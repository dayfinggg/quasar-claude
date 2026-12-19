# API contracts and error boundaries

## Architecture and module boundaries

- Make illegal states unrepresentable by replacing status flags plus conditional optional fields with tagged unions, sealed hierarchies, or enums carrying data; skip heavy typestate where the type system makes it noisy.
- Apply dependency inversion only at volatile edges (database, network, clock, randomness, vendor SDK) using consumer-owned interfaces.
- Enforce modular-monolith boundaries with tooling rather than convention (`internal/` in Go, workspace crates in Rust, `internal` visibility in .NET, JPMS or ArchUnit in Java, `import-linter` in Python, TypeScript project references or import lints, Packwerk in Rails).
- Use a transactional outbox when a database write and a published event must not diverge, and append units to bare numbers (`timeoutMs`, `sizeBytes`) when types omit them.
- Default to clear efficient forms (hash lookups, batched queries, streaming or keyset pagination, reused clients with timeouts, bounded concurrency, no blocking calls on async runtimes) and profile before further optimization.

## Error handling traps

- Separate bugs from expected failures: fail fast (panic, assertion, unchecked exception) on violated invariants so corrupted state never continues, and reserve typed return values or documented exceptions for expected outcomes (invalid input, missing record, timeout).
- Match the language idiom and check routine conditions without throwing: in exception-based languages (Java, C#, Python, Kotlin, PHP), use `Try*` or optional/union results for frequent domain rejections (validation, not found) because exceptions carry stack-trace cost and hide expected branches; keep exceptions for infrastructure failures callers only propagate.
- Library vs application errors: libraries expose stable, matchable error identities (sentinel or typed errors in Go, `thiserror` enum in Rust, rooted exception hierarchy in Java/C#/Python/PHP, discriminated union in TypeScript) so callers never parse messages; applications use broad wrapped errors with context (`anyhow`, `%w`, exception `cause`) and map once at the edge.
- Handle each error once: either recover or attach contextual action plus identifier (never secrets or full payloads) while preserving the original cause; never both log and rethrow, because duplicate log entries obscure incident root cause.
- Clean up deterministically via scoped constructs (`using`/`await using`, `defer`, `with`, try-with-resources, RAII) and fail closed whenever an authorization, signature or validation check errors.

## Retries and timeouts

- Put retries in one layer only, because nested retries across gateway, client and worker multiply into a retry storm.
- Retry only idempotent operations (or calls guarded by an idempotency key) on transient faults (timeouts, connection resets, HTTP `429`, `503`), using exponential backoff with jitter, a cap on attempts or total duration, and honoring `Retry-After`. Never retry validation errors or other `4xx` responses.
- Job and queue consumers must distinguish transient retry (bounded backoff), poison message (dead-letter) and duplicate delivery (idempotent drop), because brokers deliver at least once.

## Backward compatibility (AIP-180)

Within a major version, never remove or rename fields or endpoints, add a new required request field, change a default value, or tighten validation on previously accepted input. Adding an optional field or new endpoint is generally safe, but adding an enum value can break clients using exhaustive matching, so document enums as open to growth. For breaking changes, introduce the replacement alongside the old form, mark the old form deprecated with the replacement named, and remove it only in the next major version.

## HTTP API contracts

Match the project's existing response and error envelope before adopting any standard, because mixing two error shapes forces every client to parse both. Apply these defaults for new APIs:

| Area | Default and trap to avoid |
| --- | --- |
| Error format | RFC 9457 Problem Details (`application/problem+json` with `type`, `title`, `status`, `detail`, `instance`); keep body `status` equal to HTTP status, omit stack traces and internal IDs, and ensure clients ignore unknown extension members |
| Status codes | `400`/`422` field-level validation errors, `401` missing or invalid credentials, `403` authenticated without permission, `404` absent or hidden, `409` state conflict, `429` with `Retry-After` |
| Pagination (AIP-158) | Paginate every collection endpoint from v1 because adding it later breaks callers; use opaque URL-safe `page_token`, bounded `page_size` with server maximum, and empty next token at the end |
| Filtering and sorting | Map explicit query parameters through a fixed field allowlist rather than passing user field names to queries |
| Long-running operations | Return `202 Accepted` with a pollable status resource rather than holding open HTTP connections |
| `POST` idempotency | Accept an `Idempotency-Key` header and persist outcome per key; note `draft-ietf-httpapi-idempotency-key-header` is still an IETF draft, so treat exact details as convention |
| Time and money | Timestamps in RFC 3339 with offset; money as integer minor units or decimal string plus currency code, never float |
| Machine contract | Publish OpenAPI, protobuf, JSON Schema or AsyncAPI and validate or generate clients in tests so prose docs do not drift |

## Function, event and CLI surfaces

- Functions: keep required inputs positional and optional knobs in a named options object or keyword parameters rather than positional boolean flags; accept the broadest read-only interface needed and return the most specific concrete type without exposing mutable internal collections.
- Events: name in past tense (`OrderPlaced`), include schema version, event ID for deduplication, and timestamp; add fields compatibly and make consumers ignore unknown fields and handle duplicates.
- CLIs: write data to stdout and diagnostics to stderr, exit non-zero on failure, provide `--json` (or similar machine-readable output) for scriptable commands, never prompt when stdin is not a TTY, and keep flag names stable across releases.
