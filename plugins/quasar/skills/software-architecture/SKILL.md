---
name: software-architecture
description: Load before any non-trivial coding task in a medium-or-larger codebase (implementing features, designing or refactoring frontend or backend modules, shared components, services, APIs, schemas, domain models, or multi-file code changes, including alongside UI, debugging, operations, or other domain skills). Covers Ousterhout deep modules, Functional Core, parse-don't-validate, boundary security, and testable seams. Skip only for trivial one-line fixes, typo tweaks, config-only edits, or pure CSS styling with no code structure changes.
---

<scope_and_calibration>
Apply this guidance within the requested scope without drive-by refactors of untouched modules. Calibrate between flat god-files, copy-paste churn, tangled side effects, and boolean flag soup on one pole and premature abstraction, single-caller pass-through wrappers, and speculative layer trees on the other.
</scope_and_calibration>

<design_before_coding>
Inspect module boundaries, shared utilities, domain types, and conventions first so new code extends existing seams instead of reinventing helpers. Settle responsibilities, narrow interfaces, data shapes, algorithmic complexity, state transitions, and failure contracts before editing.

For non-trivial boundaries, compare two distinct interface shapes mentally (Design It Twice) and pick the simpler, deeper contract. Migrate legacy subsystems incrementally behind a Strangler Fig seam over big-bang rewrites, sweeping downstream callers, tests, and migrations together and deleting replaced paths inside touched scope rather than gating dead paths behind flags.
</design_before_coding>

<deep_modules_and_boundaries>
Build Ousterhout deep modules grounded in information hiding that encapsulate substantial logic, invariants, and changeable design secrets behind small, stable interfaces. Judge depth by interface leverage over line count, applying the deletion test to inline any wrapper whose removal makes complexity vanish rather than scatter across callers.

Separate a Functional Core of pure, deterministic domain logic from a thin Imperative Shell owning storage, network, filesystem, clock, and randomness so core rules stay easy to test without heavy mocks. Favor high cohesion, low coupling, vertical slices for greenfield features where appropriate, and acyclic dependencies inward so domain logic never imports transport or database clients.

Add hexagonal ports and adapters only at real external boundaries where two concrete adapters exist or are genuinely needed (production and test double), skipping single-adapter interfaces over internal types. Prefer composition over inheritance, keep a Single Source of Truth for schemas and constants, avoid re-exporting barrel swamps hiding cycles, and apply the Rule of Three before extracting shared abstractions.
</deep_modules_and_boundaries>

<data_state_and_errors>
Apply parse, don't validate at untrusted boundaries (user input, network payloads, storage, queues, startup config) by decoding raw data once into refined domain types and immutable value objects, then trust those types inside the core. Make illegal states unrepresentable with exhaustive discriminated unions and explicit state machines over overlapping optionals or flag soup.

Use branded or opaque domain IDs to prevent transposing identical primitives, keep ubiquitous language consistent within bounded contexts, and apply Command-Query Separation (CQS) separating mutating commands from side-effect-free queries. Model expected domain failures as typed error results while letting unexpected defects fail loudly with preserved cause chains.
</data_state_and_errors>

<security_boundaries>
At untrusted boundaries, auth, shared state, and external I/O, enforce parameterized queries, argv arrays without shell interpolation or `eval`, context-escaped output, log neutralization, canonical base-path containment, server-side authorization and IDOR checks, fail-closed environment secrets, TLS verification, CSPRNG, AEAD encryption, slow password hashing, constant-time secret comparison, SSRF IP filtering, data-only deserialization, atomic TOCTOU-safe writes, idempotency keys, scoped resource cleanup, bounded payloads and timeouts, UTF-8, UTC timestamps, and exact decimals or minor units for money.
</security_boundaries>

<testability_and_scale>
Treat the public interface as the test surface and verify vertical slices across real seams, matching doubles to four dependency tiers (plain values for pure core, in-memory stand-ins for local stores, in-memory adapters behind ports for remote services, boundary mocks only for true external boundaries) and reinforcing intricate rules with property invariants or differential checks.

When the task involves distributed services, high-throughput queues, multi-step consistency, or flaky remote dependencies, read [distributed-resilience.md](./references/distributed-resilience.md) before finalizing the boundary design.
</testability_and_scale>
