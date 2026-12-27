<distributed_resilience>
Keep request handlers stateless with externalized durable state so services scale horizontally and restart cleanly. Parse startup config once with fail-fast schema validation and inject typed config downward instead of reading global environment state inside domain logic.

Guard mutating operations with idempotency keys persisted atomically with the state change, keep transaction scopes short without spanning remote calls, and use a transactional outbox when durable writes and outbound events must stay consistent.

Bound every query, payload, and parallel fan-out with explicit limits, keyset or cursor pagination over offset scans on growing collections, batched lookups avoiding N+1 round trips, streaming for large payloads, bounded concurrency, non-blocking backpressure, structured task lifetimes, timeouts, and end-to-end deadline and cancellation propagation.

At unstable remote boundaries, pair bounded retries with exponential backoff, jitter, and retry budgets alongside circuit breakers, bulkheads, and load shedding, avoiding cold untested fallback paths. Emit concise structured logs at boundary milestones with propagated correlation or trace IDs while excluding secrets and personal data.
</distributed_resilience>
