---
name: tests
description: "Designs, writes, and runs automated tests across Vitest, node:test, Jest, Playwright, pytest, Go, cargo test, nextest, JUnit, and xUnit, covering test levels, doubles, TDD, property/snapshot/mutation tools, and CI flake quarantine. Triggers when editing testable code, tests, or CI test configs."
---

# Automated testing

## Baseline from the project

Read the manifest, test config, CI test job, and two nearby tests before writing tests so new tests match the runner, assertions, fixtures, and layout. Check the installed runner version in the lockfile or via its version command because flags and defaults shift across major releases. Run existing tests for the touched area before editing code to separate pre-existing failures and confirm the non-interactive command.

## Scope, level, and structure

- Test observable behavior through public interfaces. Put each check at the lowest confident level: sociable unit tests with real collaborators for logic, narrow integration tests against real databases/serialization/HTTP boundaries instead of mismatched in-memory substitutes, and minimal end-to-end tests for critical user paths. Omit tests for trivial getters, constants, and third-party behavior.
- Use straight-line arrange-act-assert bodies and parametrized/table-driven cases for multi-input logic. Derive expected values from requirements rather than copying code output.
- For large changes, write readable outside-in acceptance tests before code. For behavior-preserving migrations or rewrites, add a differential test comparing old and new outputs on generated inputs.

## Red-first TDD and regressions

- Watch every new test fail once for the right reason so unawaited async assertions, unreached callbacks, and tautological mocks cannot pass silently. Use Canon TDD when requirements are clear, and write characterization tests before refactoring undocumented legacy code.
- Reproduce every bug in a failing test at the lowest layer before editing production code, naming tests after behavior rather than ticket numbers. Commit counterexamples from fuzzers or property tests (`testdata/fuzz/`, `proptest-regressions/`, `@example`).

## Test doubles and determinism

- Prefer realism over isolation: real fast deterministic collaborators first, then fakes backed by a shared contract suite, then stubs, and mock call verification only when the call itself or its absence is the behavior. Prefer dependency injection over module patching, and patch at the lookup site rather than the definition site.
- Inject or fake clocks and timers, seed randomness, isolate temp directories and database state, and poll with runner wait helpers instead of fixed sleeps. For deterministic flaky reproduction (`repeat.py`), bisection, and non-interactive debuggers, use the `debug` skill.

## Coverage, tools, and suite integrity

Iterate on the narrowest non-interactive subset, then run the full CI-equivalent suite plus linter and type checker. Use branch coverage on changed lines as a map for untested behavior, not a quota. Apply property-based tests to parsers, serializers, invariants, and state machines, snapshot tests only to small reviewed contracts, and mutation testing to critical logic when defects escape. Never bulk-update snapshots without reading every diff, and remove `.only` markers and temporary skips before finishing.

## Reference files

| File | Read when |
| --- | --- |
| [references/ci-and-flakiness.md](references/ci-and-flakiness.md) | Configuring CI test jobs, sharding, reports, caching, flake quarantine, or retries |
| [references/techniques.md](references/techniques.md) | Selecting tools, flags, or CI modes for property-based tests, snapshots, coverage, or mutation testing |
| [references/javascript.md](references/javascript.md) | Vitest, `node:test`, Jest, or Playwright Test |
| [references/python.md](references/python.md) | pytest, Hypothesis, pytest-xdist, or Python coverage |
| [references/go.md](references/go.md) | Go tests, `testing/synctest`, fuzzing, or benchmarks |
| [references/rust.md](references/rust.md) | `cargo test`, `cargo-nextest`, `insta`, `proptest`, or Rust coverage and mutants |
| [references/jvm.md](references/jvm.md) | JUnit 6, Gradle, Maven Surefire, JaCoCo, or PIT |
| [references/dotnet.md](references/dotnet.md) | xUnit.net v3, MSTest, or Microsoft Testing Platform |
