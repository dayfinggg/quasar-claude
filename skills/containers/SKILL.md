---
name: containers
description: "Guides Docker image authoring, hardening, Compose configuration, bounded log inspection, and safe rollouts across Dockerfile, BuildKit, and Docker Compose. Use when writing or reviewing Dockerfiles, .dockerignore, compose.yaml, healthchecks, container logs, multi-stage builds, or rebuild verification."
---

# Containers

Resolve every `references/` and `scripts/` path from the directory containing this `SKILL.md` (not the repo cwd). Detailed checklists, recipes, and tables live only in the linked files below, so read every matching reference before editing or running commands.

## Read before acting

Read both files together when changing both image build stages and runtime Compose configuration.

| Task involves | Read |
| --- | --- |
| `.dockerignore`, multi-stage builds, caching, BuildKit mounts, non-root, `HEALTHCHECK` | [references/dockerfile.md](references/dockerfile.md) |
| Compose hardening, `depends_on`, log rotation, bounded logs, rebuilds, rollouts | [references/compose-and-ops.md](references/compose-and-ops.md) |

## Baseline

- Use multi-stage builds with non-root runtime users, minimal bases without `:debug`, and BuildKit secret mounts rather than `ARG` or `ENV`.
- Validate with `docker compose config --quiet` and apply updates with `docker compose up -d --wait` using pinned tags or digests.
- Always bound log commands with `--tail` and `--since`; never run `docker compose down -v` on stateful stacks unconfirmed.

## Related skills

Use `deploy` for host-level SSH, nginx, systemd, DNS/TLS, and database cutovers.
