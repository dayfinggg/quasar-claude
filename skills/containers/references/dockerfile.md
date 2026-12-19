# Dockerfile authoring, caching, and hardening

## Build context and `.dockerignore`

Docker sends the entire build context to the daemon before executing instructions. Add a `.dockerignore` at the context root to keep secrets out of builds and minimize transfer time:

```text
.git
.gitignore
node_modules
dist
build
target
__pycache__
.env*
*.log
README.md
*.md
.vscode
.idea
```

Keep explicit exceptions (for example `!.env.example`) only when required during build.

## Layer caching and BuildKit mounts

Docker invalidates a layer and every instruction after it whenever an input changes. Place stable layers (base image, OS packages, dependency manifests, dependency install) before volatile layers (application source copy and build).

Use `COPY --link` when copying independent build artifacts or static binaries so layers remain reusable even if parent layers change. Use BuildKit `RUN --mount` directives (`# syntax=docker/dockerfile:1`) instead of copying secrets or bloating layers with download caches:

| Mount type | Use | Key options and safety rule |
| --- | --- | --- |
| `type=cache` | Persist `apt`, `pip`, `npm`, `go`, or `cargo` caches across builds | `target=<abs-path>`, optional `id`, `sharing=shared\|private\|locked`, `mode` |
| `type=secret` | Supply build-time tokens or credentials without baking them into layers | Pass `--secret id=<name>,src=<file>` on `docker buildx build`; mounted at `/run/secrets/<name>` only during that `RUN` step |
| `type=ssh` | Clone private Git repos via host SSH agent or key | Pass `--ssh default` on `docker buildx build`; mount only for the clone step and never copy keys into the image |

```dockerfile
RUN --mount=type=cache,target=/root/.npm \
    npm ci
RUN --mount=type=secret,id=npm_token \
    NPM_TOKEN="$(cat /run/secrets/npm_token)" npm ci --omit=dev
```

Never pass passwords, tokens, or private keys through `ARG` or `ENV`, because both remain readable via `docker history` or `docker inspect`.

## Multi-stage builds and base selection

Use named build stages (`AS builder`, `AS runner`) to separate compilers, SDKs, and dev dependencies from the production runtime image. Choose the narrowest base the runtime actually needs:

| Runtime base | Contents | Use when |
| --- | --- | --- |
| `gcr.io/distroless/static-debian13:nonroot` | `ca-certificates`, `tzdata`, `/tmp`, `/etc/passwd` (no `glibc`, no shell) | Statically linked Go/Rust binaries (`CGO_ENABLED=0`) |
| `gcr.io/distroless/base-debian13:nonroot` | `static` contents plus `glibc`, `libssl`, and minimal POSIX libs (no shell) | Dynamically linked binaries or interpreters needing `glibc` |
| Official `slim` / `alpine` | Minimal OS libs plus package manager and shell | Apps needing small runtime packages or OS-level tools |

In distroless images, `:nonroot` defaults to user `nonroot` (UID `65532`) with `/home/nonroot`. Never deploy `:debug` or `:debug-nonroot` tags in production because they add a busybox shell and utilities that expand the attack surface; reserve them strictly for temporary staging troubleshooting.

## Non-root user, signals, and `HEALTHCHECK`

When not using a `:nonroot` base, create a dedicated system user/group in the final stage, copy artifacts with `--chown`, and switch with numeric `USER <uid>:<gid>` (numeric IDs let orchestrators verify non-root policies without parsing `/etc/passwd`).

```dockerfile
# syntax=docker/dockerfile:1

FROM node:22-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci
COPY . .
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
RUN addgroup -g 1001 -S app && adduser -S app -u 1001 -G app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --omit=dev
COPY --link --from=builder --chown=1001:1001 /app/dist ./dist
USER 1001:1001
STOPSIGNAL SIGTERM
EXPOSE 3000
CMD ["node", "dist/index.js"]
```

Use JSON exec form for `CMD` and `ENTRYPOINT` (`["node", "dist/index.js"]`) so PID 1 receives `SIGTERM` directly instead of being wrapped in `/bin/sh -c`, which swallows signals.

When baking `HEALTHCHECK` into an image, tune its flags explicitly (`--interval`, `--timeout`, `--start-period`, `--start-interval`, `--retries`) and keep the command lightweight so probes do not spawn heavy processes. In shell-less distroless images, either invoke a small probe subcommand built into the app binary or define the probe externally in the orchestrator. Set `HEALTHCHECK NONE` only when intentionally overriding a base image check.
