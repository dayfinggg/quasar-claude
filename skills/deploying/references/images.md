# Container images

These rules apply to a Dockerfile and to the image it builds.

## Base and build

- Start from an official image in its small variant, with the tag of the runtime version that the project states. A build from `latest` changes without notice.
- Where the same build must give the same image, pin the base by its digest, and let an update tool such as Renovate or Dependabot raise it.
- Build in stages. Compilers and build tools stay in the first stage, and the last stage holds only what runs.
- Copy the list of dependencies and install them before you copy the source, so the layer with the dependencies is reused while only the source changes.
- Install from the lock file in its frozen mode, such as `npm ci`, `uv sync --frozen`, or `cargo build --locked`.
- Write a `.dockerignore` that leaves out `.git`, `.env` and other secrets, installed dependencies, build output, and local data.

## Secrets

- Keep secrets out of `ARG`, `ENV`, and `COPY`, because each of them stays in the image and in its history.
- Pass a secret that the build needs with `RUN --mount=type=secret`, and pass the secrets of the running service when the container starts.

## The running process

- Run as a user that is not root, set with `USER`, and make each path the service writes to belong to that user.
- Write `CMD` and `ENTRYPOINT` in the exec form, as in `CMD ["server", "--port", "3000"]`. The process then receives the stop signal itself, which a shell in front of it would swallow.
- Let the service stop cleanly on `SIGTERM`. It stops taking new requests, finishes the ones in flight, and exits.
- Run one service in one container, read its configuration from the environment, and write its log to standard output without buffering.

## Health

- Give the image a `HEALTHCHECK`, or give the service one in the Compose file.
- Write the check with a program that the image holds. A small image has no `curl`, so call the runtime of the service or a health command of the program itself.
- Point the check at an endpoint that answers only when the service can do its work.

## Check

- Lint the Dockerfile with `hadolint`, and build the image once.
- Scan the image for known weaknesses with Trivy or Grype where one is installed.
