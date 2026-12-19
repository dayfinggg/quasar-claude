# Release strategies, canary analysis, and container rollouts

## Core release discipline

Separate components that change at different rates: application binaries, OS/runtime packages, service config, and feature flags. Release from pinned, reproducible builds with unique append-only release IDs (such as timestamps or incrementing release numbers) so rollback selects a known prior release rather than rebuilding from head. Keep runtime startup fast and handle `SIGTERM` by stopping new request intake, draining in-flight requests, or returning unfinished queue jobs cleanly so orchestrators can replace instances without errors.

## Blue-green deployment

Maintain two identical production environments (blue and green): deploy and smoke-test the candidate on the idle slice, then flip the load balancer or router to shift traffic at once. Keep the previous slice warm until stability is confirmed so rollback is a router reversal.

Two traps cause blue-green failures:

- Database schema coupling: never couple breaking DDL to a blue-green app flip. Apply backward-compatible schema expansion first, verify a clean rollback point, flip application traffic, and remove old schema only in a later release.
- Write divergence after cutover: once traffic writes to the new slice, flipping back to the old slice loses or conflicts with transactions written during the window unless both slices share one compatible database, transactions are dual-fed, or the cutover begins with a brief read-only verification phase.

Running both blue and green concurrently with weighted routing turns blue-green into an A/B canary instead of a risky before-and-after switch.

## Canary releases and metric evaluation

Canarying exposes a small production traffic slice to the candidate (canary) while comparing it side by side against the stable population (control) to cap error-budget burn.

- Run only one canary at a time per service; overlapping canaries contaminate signals and complicate incident response.
- Ramp in stages: start with a tiny population checking clear failure signals (crashes, 5xx errors), then expand to a larger population to evaluate subtler latency or saturation metrics during representative load (off-peak windows hide lock contention and concurrency bugs).
- Break down metrics by serving version (canary vs control). Whole-service aggregates hide localized failures (a 20% error rate on a 5% canary looks like a 1% global blip), and before/after time comparisons confuse diurnal or weekday/weekend traffic shifts with release regressions.
- Keep metric aggregation intervals equal to or shorter than the canary duration; an hourly error metric evaluated over a 30-minute canary mixes pre-canary noise into the verdict.
- Select a small set of attributable SLIs (status codes, request latency, correctness) rather than noisy host-level CPU metrics polluted by colocated processes. Exclude user-driven 4xx noise (such as external broken links causing 404s) and pair with synthetic black-box URL checks.
- Guard against shared failure domains: because canary and control often share databases, caches, or client sessions, a broken canary can degrade control too; always check absolute SLO thresholds alongside relative A/B deltas.
- For asynchronous pipelines, run the canary at least as long as one full work unit and keep each work unit inside either the canary worker pool or the control pool.
- Treat synthetic load and traffic teeing (mirroring production requests and discarding canary responses) as supplements, not replacements: synthetic load misses real state and risks billing side effects, while teeing distorts cache hit rates and stateful backends.

## Feature toggles

Categorize toggles by longevity and dynamism so temporary flags do not become permanent complexity:

| Category | Lifespan | Dynamism | Use |
| --- | --- | --- | --- |
| Release toggles | Short (days to weeks) | Usually static/config | Hide incomplete trunk code; decouple deploy from launch |
| Experiment toggles | Short to medium | Dynamic per request | Controlled A/B hypothesis testing (do not conflate with short canary checks) |
| Ops toggles | Mostly short; few permanent kill switches | Dynamic runtime | Degrade expensive or risky subsystems fast under incident or peak load |
| Permissioning toggles | Long-lived | Dynamic per user/tier | Gate paid, internal, or beta capabilities |

Track an expiration date or removal task for every release and short-lived ops toggle so dead branches are deleted once rollout completes.

## Docker Compose rollouts and health checks

In Compose short syntax, `depends_on` waits only for container start, not readiness. Use `healthcheck` with `depends_on` `condition: service_healthy` and deploy with `docker compose up -d --wait --wait-timeout 120`. For Swarm or orchestrators honoring the Compose Deploy spec, set `order: start-first` (when host ports do not collide), `failure_action: rollback`, and `monitor` windows so replacements pass health checks before old tasks stop. See the `containers` skill for Dockerfile hardening, full `healthcheck` tuning, bounded log inspection, and rebuild verification.

## Kubernetes Deployments and probes

Default `RollingUpdate` sets both `maxUnavailable` and `maxSurge` to `25%` (they cannot both be `0`). For strict zero-downtime capacity preservation, set `maxUnavailable: 0` and `maxSurge: 1` (or `25%`). Set `minReadySeconds` above `0` so a Pod must stay ready without crashing before the rollout advances, and keep `progressDeadlineSeconds` (default `600`) larger than `minReadySeconds`.

Verify and roll back declaratively:

```bash
kubectl rollout status deployment/app --timeout=300s
kubectl rollout history deployment/app
kubectl rollout undo deployment/app --to-revision=2
```

Configure all three probes distinctly to avoid cascading outages:

- `startupProbe`: gates `livenessProbe` and `readinessProbe` during slow initialization (`failureThreshold * periodSeconds` covers max boot time).
- `readinessProbe`: controls EndpointSlice membership (traffic routing). Check critical downstream dependencies here so unready Pods stop receiving traffic without being killed. Before `initialDelaySeconds`, readiness is treated as `Failure`.
- `livenessProbe`: kills and restarts deadlocked containers. Never check external dependencies (like a shared DB) in liveness, or a transient DB blip restarts the entire fleet and triggers a cascading outage. Keep `failureThreshold` higher than readiness so Pods drain before termination.

Probe pitfalls to account for in Kubernetes: `httpGet` stops reading response bodies after `10 KiB` and abruptly closes the socket (causing broken-pipe log noise unless the health endpoint returns a tiny body); `exec` probes fork processes on every tick and spike node CPU at high pod density (prefer `httpGet`, `grpc`, or `tcpSocket`); `httpGet` skips TLS certificate verification on `scheme: HTTPS` and follows up to 10 same-host redirects; probe-level `terminationGracePeriodSeconds` is allowed on liveness/startup probes but rejected on readiness probes; `protocol: HTTP2` (h2c) requires `scheme: HTTP`, and gRPC `mode: TLS` skips certificate verification.
