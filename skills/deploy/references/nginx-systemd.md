# nginx and systemd operations

## nginx configuration checks and zero-downtime reloads

Always validate `nginx` configuration syntax and referenced files (such as TLS certificates and includes) before signaling a running master process:

```bash
sudo -n nginx -t
sudo -n nginx -s reload
```

Use `nginx -T` to test and dump the full resolved configuration (including all included files) for auditing before edits or cutovers, and `nginx -V` to inspect compiled modules and configure flags.

Sending `HUP` (equivalent to `nginx -s reload`) causes the master process to validate syntax and try opening new log files and listen sockets first. If opening fails, the master rolls back and keeps serving with the old configuration. If it succeeds, the master spawns new worker processes with the new configuration and asks old workers to close listen sockets, finish servicing active clients, and exit gracefully.

| Master signal | Equivalent `-s` | Purpose |
| --- | --- | --- |
| `HUP` | `reload` | Reload config, start new workers, gracefully drain old workers |
| `QUIT` | `quit` | Graceful shutdown after finishing active client requests |
| `TERM`, `INT` | `stop` | Fast shutdown dropping active connections |
| `USR1` | `reopen` | Reopen log files after external rename during log rotation |
| `USR2` | none | Launch upgraded binary alongside old master (renames PID file to `.oldbin`) |
| `WINCH` | none | Gracefully stop old master's workers while keeping old master sockets open for rollback |

Enable `quic_bpf` when terminating HTTP/3 QUIC connections so established QUIC sessions survive reloads and binary upgrades without dropping.

## Upgrading the nginx executable on the fly

When replacing the `nginx` binary in place without dropping connections:

1. Place the new executable over the old path and verify with `nginx -t`.
2. Send `USR2` to the running master PID. The master renames `nginx.pid` to `nginx.pid.oldbin` and spawns the new master and workers while old workers still accept traffic.
3. Send `WINCH` to the old master PID (`cat /run/nginx.pid.oldbin`). Its workers drain and exit, while the old master retains its listen sockets so rollback remains instant.
4. Verify requests against the new workers. If healthy, send `QUIT` to the old master PID so only the new master and workers remain.
5. To roll back before sending `QUIT` to the old master: send `HUP` to the old master (restarts old workers without re-reading config) and then `QUIT` to the new master (or `TERM` for immediate exit; once the new master exits, the old master drops the `.oldbin` suffix and resumes).

## systemd unit verification and reload discipline

Validate edited unit files and drop-ins before reloading `systemd`, because broken syntax or missing referenced units surface immediately under `systemd-analyze verify`:

```bash
sudo -n systemd-analyze verify /etc/systemd/system/app.service
sudo -n systemctl daemon-reload
sudo -n systemctl --no-pager --no-ask-password reload-or-restart app.service
sudo -n systemctl is-active --quiet app.service
```

Distinguish unit-file reloads from service-config reloads: `systemctl daemon-reload` reloads unit files on disk into `systemd` itself (required after editing a `.service` file or drop-in), whereas `systemctl reload <unit>` invokes `ExecReload=` to tell the daemon to reload its own config. Running `systemctl cat <unit>` displays disk files, which can differ from what `systemd` loaded if `daemon-reload` was skipped.

| Command | Behavior | Use when |
| --- | --- | --- |
| `reload-or-restart` | Runs `ExecReload=` if supported, else stops and starts; starts inactive units | Deploying config or release updates that must leave the unit running |
| `try-reload-or-restart` | Same as above, but does nothing if the unit is stopped | Package hooks or multi-host scripts touching optional services |
| `restart` | Stops and starts the unit (note: preserves `FileDescriptorStoreMax=` FDs while jobs are pending) | Deploying a new binary or environment change requiring fresh process state |
| `is-active --quiet` | Exits `0` if active, non-zero otherwise | Post-deploy health gate in scripts |
| `is-failed` | Exits `0` if any listed unit (or system, with no args) is failed | Checking for crashed units after a deploy |
| `reset-failed` | Clears `failed` state and resets `StartLimitBurst=` / restart counters | Recovering a unit locked out by crash-loop rate limits after fixing the cause |

## Designing reliable service units for deploys

Prefer `Type=exec`, `Type=notify`, or `Type=notify-reload` over the default `Type=simple`. Under `Type=simple`, `systemd` marks the service started immediately after `fork()` and before `execve()` or socket binding, so dependent units and deploy checks see false readiness even if the binary fails to launch.

Avoid asynchronous `ExecReload=kill -HUP $MAINPID` when other steps or units depend on reload completion, because `systemctl reload` returns before the daemon finishes reloading. Use `Type=notify-reload` when the daemon supports `sd_notify` reload notifications, or configure `ExecReload=` with a command that blocks until the reload completes.

Set `Restart=on-failure` (default is `no`) so crashes trigger automatic recovery without restarting after intentional `systemctl stop`. Tune `TimeoutStopSec=` (defaults to `DefaultTimeoutStopSec=` from manager config) above your application's graceful request-drain time so `SIGTERM` finishes in-flight requests before `systemd` sends `SIGKILL`.

## Post-deploy log triage with journalctl

Always scope `journalctl` by unit, deploy start timestamp, priority, and line cap with `--no-pager` so output stays bounded and non-interactive:

```bash
journalctl -u app.service --since "<YYYY-MM-DD HH:MM:SS>" -p warning --no-pager -n 200
journalctl -u app.service --since "-10 min" -o short-full --no-pager -n 100
```

Priority filtering (`-p`) uses syslog levels `0` (`emerg`) through `7` (`debug`); passing a single level such as `-p err` (3) or `-p warning` (4) shows that severity and everything more severe, while `FROM..TO` selects a range. Using `-o short-full` emits timestamps in the exact format accepted by `--since=` and `--until=`, making follow-up queries copy-paste exact.
