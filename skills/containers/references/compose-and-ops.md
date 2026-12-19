# Docker Compose hardening, healthchecks, logs, and rollouts

## Hardened `compose.yaml` service baseline

Apply least-privilege runtime settings, bounded log rotation, graceful shutdown windows, and readiness checks directly in `compose.yaml`:

```yaml
services:
  app:
    build:
      context: .
    image: registry.example.com/app:${IMAGE_TAG:?set IMAGE_TAG}
    restart: unless-stopped
    read_only: true
    tmpfs:
      - /tmp
    cap_drop:
      - ALL
    security_opt:
      - no-new-privileges:true
    stop_grace_period: 30s
    logging:
      driver: json-file
      options:
        max-size: "10m"
        max-file: "3"
    healthcheck:
      test: ["CMD", "wget", "-qO-", "http://127.0.0.1:3000/health"]
      interval: 15s
      timeout: 5s
      retries: 3
      start_period: 20s
      start_interval: 5s
    depends_on:
      db:
        condition: service_healthy
```

Key options and invariants:

| Option | Behavior and rule |
| --- | --- |
| `read_only: true` + `tmpfs` | Makes root filesystem immutable; add `tmpfs` or named volumes only for paths the app must write |
| `cap_drop: [ALL]` | Strips default Linux capabilities; re-add only specific required caps with `cap_add` |
| `no-new-privileges:true` | Blocks privilege escalation via setuid/setgid binaries inside the container |
| `stop_grace_period` | Wait time after stop signal (`SIGTERM` default, or `STOPSIGNAL`) before `SIGKILL`; set above max in-flight request duration |
| `restart` | Use `unless-stopped` or `on-failure` (optionally `on-failure:<n>`); avoid `no` on long-running services and watch crash loops |
| `logging` (`max-size`, `max-file`) | Caps retained log files on disk so verbose stdout/stderr cannot fill host storage |

## Healthchecks and startup ordering

`depends_on` short syntax (`depends_on: [db]`) waits only until the dependency container starts, not until it accepts connections. Pair long-form `condition: service_healthy` with a real `healthcheck`:

- `start_period`: startup grace window where failed probes do not count toward `retries` (a single success marks the container healthy immediately).
- `start_interval`: faster probe cadence used only during `start_period` (requires Docker Engine 25.0+ and current Compose).
- Keep healthcheck commands self-contained and fast (use a binary already present in the image, such as `wget`, `curl`, `pg_isready`, or an app `--healthcheck` flag). Do not check optional external third-party APIs in container healthchecks, or transient outages restart healthy containers.

## Bounded log inspection

Never run bare `docker logs <name>` or unbounded `docker logs -f` / `docker compose logs -f` in automated or diagnostic workflows: `--tail` defaults to `all`, which dumps the entire retained history, and `-f` blocks forever. Always combine `--tail` (`-n`) and `--since` (and `--until` for fixed incident windows):

```bash
docker compose logs --tail 100 --since 15m --timestamps app
docker logs --tail 50 --since 2026-01-15T12:00:00Z --until 2026-01-15T12:30:00Z app-container
```

Accepted `--since` / `--until` formats are Go-style durations (`15m`, `1h30m`, `24h`), RFC 3339 timestamps (or `YYYY-MM-DD[THH:MM:SS]`), and Unix epoch seconds. Combine with `--no-log-prefix` when piping clean JSON lines to `jq`.

## Safe rebuild and rollout verification

Execute updates in discrete, verifiable steps so failures surface before live traffic breaks:

1. Validate interpolated configuration without touching running containers:
   `docker compose config --quiet` (run `docker compose config` without secrets printed if inspecting rendered keys).
2. Check current running state and record the currently deployed image tag/digest for rollback:
   `docker compose ps` and `docker inspect --format '{{.Config.Image}} {{.Image}}' <container>`.
3. Build or pull the target image before stopping the running container:
   `docker compose build --pull app` (or `docker compose pull app` for prebuilt registry artifacts).
4. Recreate and wait until healthchecks report `healthy`:
   `docker compose up -d --wait --wait-timeout 120 app`.
   Avoid `--force-recreate` unless config/env/mount changes require it, and never run `docker compose down -v` or `--remove-orphans` on stateful stacks without explicit confirmation because `-v` deletes named volumes.
5. Verify post-rollout state:
   - `docker compose ps` shows expected state (`running (healthy)`) and zero unexpected restart count increases.
   - `docker compose logs --tail 100 --since 5m app` contains no startup errors, crash loops, or permission failures.
   - Hit live HTTP/TCP endpoints (status code, TLS, expected version) to confirm the process handles real traffic.
6. Roll back cleanly if checks fail by restoring the previous pinned `IMAGE_TAG` (or image digest) and re-running `docker compose up -d --wait app`.

For Swarm or orchestrators honoring the Compose Deploy spec, set `order: start-first` (when host ports do not collide), `failure_action: rollback`, and `monitor` windows so replacements pass health checks before old tasks stop.
