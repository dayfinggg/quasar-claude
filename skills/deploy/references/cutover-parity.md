# Parity inventory and staged cutover for a replaced system

## Contents

- Why a listed check set is not enough
- Parity inventory areas
- Route inventory from access logs
- Acceptance by real user flows
- Staged cutover with bake time

## Why a listed check set is not enough

A request or a plan names the checks its author thought of, and a system that has run for years does more than anyone lists. Under Hyrum's law every observable behavior of the old system has someone who depends on it, accidental features and bugs included, so the old system is the specification, and parity covers its responses, state changes, timing, and side effects ([Google SRE on client-transparent migrations](https://sre.google/prodcast/transcripts/sre-prodcast-01-05/)). Build the inventory mechanically from the old system itself, compare it with the target, and finish this before the first production unit moves.

## Parity inventory areas

Walk every area, because the gap sits in the one nobody opened.

| Area | Enumerate on the old system | Compare with the target by |
| --- | --- | --- |
| Runtime | Versions of the language runtime, its extensions, system packages, and the database engine | Sorted version lists with `comm` |
| Configuration | Every constant, environment variable, and directive in config files and service units | Name sets with `comm`, then a fingerprint per value (length plus `sha256sum`) so no secret is printed |
| Identity and access | Every sign-in path (roles, local accounts, SSO callbacks, API tokens, HTTP Basic), credential storage, sessions, and file/dir permissions (`owner:group`, mode, ACLs) | Exercise each sign-in flow end to end on the target hostname with one real account per role; diff `stat` owner and mode on runtime paths |
| State outside the repository | Uploaded and generated files, runtime assets, key files with owner and mode, caches (application, page, CDN, proxy) and indexes not rebuilt on deploy | `rsync -rcn --itemize-changes` or sorted `sha256sum` manifests by content; verify cache headers (`Cache-Control`, `Vary`), warm/purge rules, and TTLs |
| Scheduled and background work | `crontab -l` for every service user, `/etc/cron.*`, `systemctl list-timers`, queue workers, and state files they maintain | Line-by-line diff of cron/timer schedules, one verified run of each job on the target, and old-side jobs disabled at cutover |
| Network edge and security headers | DNS records and TTL, TLS certs and renewal, redirects/rewrites, listening ports, firewall rules, and HTTP security headers (CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy`, CORS) | `dig`, `openssl s_client`, `ss -tlnp`, redirect replay, and `curl -sSI` header diff (including `404`/`500` responses) |
| Integrations | Webhooks and callbacks registered with the old address, outbound mail, API keys readable by the new service user, third-party allowlists of the old IP | One live call per integration from the target |
| Per-tenant settings | Every setting that differs between tenants or sites | A table of old against new values per tenant |
| Data semantics | Constraints, sequences, encodings, collations, time zones, and rows whose meaning depends on other rows | The four-layer verification in `data-migration-rollback.md` plus rendered pages that depend on those rows |
| Operations | Limits (upload size, timeouts, worker and connection pools), backups, log rotation, monitoring, alerts | Config diff, one restored backup, and one fired alert |

Compare content, never presence alone, because a file or constant that exists on both sides with a different value is the common failure.

## Route inventory from access logs

Derive the URL and action list from real traffic instead of memory. Take the old system's access logs for a period that covers weekly routines (7 to 30 days), group by method and normalized path, and keep every non-`GET` endpoint and the most requested paths per status code.

```bash
awk '{p = $7; gsub(/[0-9]+/, "N", p); print $6, p, $9}' access.log | sort | uniq -c | sort -rn | head -n 300
```

Replay the list against the target before DNS or proxy changes by pinning the host name to the new address, and diff the status code and a content marker per route against the old system. Replay only read requests against live data and exercise writes on a copy, because a replayed write changes state a second time.

```bash
curl -sS -o /dev/null -w '%{http_code} %{url_effective}\n' --resolve example.com:443:203.0.113.10 https://example.com/path
```

Record the old system's own `401`, `403`, `404`, and `5xx` routes as the baseline, so a route that already failed is not counted as a regression and a new failure stands out.

## Acceptance by real user flows

Write acceptance from what each kind of user does in a working day, then add the listed checks. For each role, run the full path on the target: sign in, open the main work screen, create, edit, save, upload, search, and sign out. Give an independent verifier the goal and the roles together with the checklist and ask for an exploratory pass over what the list omits, because a verifier that only replays listed checks repeats the author's blind spots. State each acceptance with its scope (which flows, how many checks), because a bare "passed" reads as covering everything.

When one defect escapes to users, treat it as a sample of its class and sweep the whole inventory area it belongs to across every unit before the next step.

## Staged cutover with bake time

Build and rehearse the rollback before the first switch, so it takes minutes when a signal fires. Move one unit first and hold a bake time, the period after the switch in which the old side stays ready for rollback while health is watched, long enough for real users of every role to work on the new side, because minutes of green smoke checks do not cover a user who signs in an hour later. Define the bake time per unit, the signals to watch, and the rollback trigger before the start.

| Signal during bake time | Source |
| --- | --- |
| New `401`, `403`, `404`, and `5xx` routes against the baseline | Access and error logs of the target, grouped by route |
| Failed sign-ins and lockouts | Authentication log or attempts table |
| Slow requests and pool saturation | Slow log, worker pool status, database activity view |
| Application errors | Error log and exception tracker entries newer than the switch timestamp |
| Reports from users | Support channel, because some breakage never reaches a server log |

Move the next unit only after the bake time ends clean, and widen the batch step by step instead of switching the remaining units minutes apart.
