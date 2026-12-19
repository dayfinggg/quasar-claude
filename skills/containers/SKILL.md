---
name: containers
description: Guides Docker image authoring, hardening, Compose configuration, bounded log inspection, and safe rollouts across Dockerfile, BuildKit, and Docker Compose. Use when writing or reviewing Dockerfiles, .dockerignore, compose.yaml, healthchecks, container logs, multi-stage builds, or rebuild verification.
---

# Containers

## Build minimal, cache-friendly images

Keep the build context small with a strict `.dockerignore` excluding `.git`, local dependencies, build outputs, `.env*`, editor metadata, and documentation so secrets never reach the daemon and context transfers stay fast. Order Dockerfile instructions from least to most frequently changed: copy dependency manifests and install dependencies before copying application source.

Use multi-stage builds so compilers, SDKs, and package caches stay out of the final runtime stage. Copy only runtime artifacts with `COPY --from=<stage>` (and `--chown=<uid>:<gid>` / `--link` where supported). Never pass credentials through `ARG` or `ENV` because both persist in image history and layers; use BuildKit `RUN --mount=type=secret` or `RUN --mount=type=ssh` and `RUN --mount=type=cache` for package-manager caches.

## Harden the runtime image and container

Run application processes as a non-root user (`USER <uid>:<gid>` or a distroless `:nonroot` image such as UID `65532`) rather than UID `0`. Prefer minimal runtime bases (`slim`, `alpine`, or `gcr.io/distroless/static` / `base` with `:nonroot`), keeping `:debug` variants strictly out of production because they reintroduce shells and utilities.

Set `STOPSIGNAL` to match the application's graceful shutdown signal (default `SIGTERM`). In Compose, lock down services with `read_only: true` (mounting `tmpfs` only for writable runtime paths), `cap_drop: [ALL]` (re-adding only required capabilities via `cap_add`), `security_opt: [no-new-privileges:true]`, and bounded log rotation (`max-size`, `max-file`).

## Healthchecks, lifecycles, and bounded logs

In Compose, `depends_on` short syntax waits only for container start, not readiness. Define a `healthcheck` with `interval`, `timeout`, `retries`, `start_period`, and `start_interval`, then gate dependents with `depends_on: { svc: { condition: service_healthy } }`. Set `stop_grace_period` above the application's request-drain window and choose an intentional `restart` policy (`unless-stopped` or `on-failure`).

Always bound log queries so large retained histories never flood context or hang on streams: pass `--tail <n>` and `--since <duration|RFC3339>` to `docker logs` or `docker compose logs`, and avoid bare `docker logs` or unbounded `--follow` pipes.

## Safe rebuild and rollout verification

Validate merged Compose syntax (`docker compose config --quiet`) before changing running containers. Build images explicitly (`docker compose build`), then apply with `docker compose up -d --wait --wait-timeout 120` so Compose exits only once healthchecks pass. Pin production image tags to commit SHAs or digests so rollback selects a known prior image.

Never run `docker compose down -v` or `--remove-orphans` on stateful stacks without confirming data preservation. After rollout, verify `docker compose ps`, inspect bounded logs from the rollout timestamp for errors, and smoke-test live endpoints. For host-level SSH, nginx, DNS/TLS, or database cutovers, use the `deploy` skill.

## Common container mistakes

| Avoid | Use instead |
| --- | --- |
| `COPY . .` before installing packages | Copy manifests, install with cache mount, then copy source |
| Credentials in `ARG` or `ENV` | BuildKit `--mount=type=secret` / `type=ssh` and runtime env files |
| Bare `docker logs` or unbounded `-f` | `docker logs --tail 100 --since 15m` |
| Short-form `depends_on: [db]` | Long-form `condition: service_healthy` with a `healthcheck` |
| Distroless `:debug` tags in production | `:nonroot` runtime tags; reserve `:debug` for temporary staging |
| `docker compose down -v` on stateful apps | Targeted `up -d --wait` and pinned-tag rollback |

## Reference files

| File | Read when |
| --- | --- |
| [references/dockerfile.md](references/dockerfile.md) | Authoring `.dockerignore`, multi-stage builds, layer caching, BuildKit mounts, distroless/non-root hardening, or `HEALTHCHECK` |
| [references/compose-and-ops.md](references/compose-and-ops.md) | Configuring Compose healthchecks, runtime hardening, log rotation, bounded `docker logs`, or safe rebuild/rollout verification |
