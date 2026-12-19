---
name: tests
description: "Guides automated testing across Vitest, Node test runner, Jest, Playwright, pytest, Go, cargo test, nextest, JUnit, and xUnit covering TDD, doubles, property, snapshot, coverage, mutation, and CI flakiness. Use when editing testable code, tests, or CI test configs."
---

# Automated testing

Resolve every `references/` and `scripts/` path from the directory containing this `SKILL.md` (not the repo cwd). Detailed checklists and tables live in the linked files below; read every matching reference first, including both the language runner and `techniques.md` or `ci-and-flakiness.md` when applicable.

## Read before acting

| Task involves | Read |
| --- | --- |
| CI jobs, sharding, reports, retries, flakes | [references/ci-and-flakiness.md](references/ci-and-flakiness.md) |
| Design, doubles, property, snapshot, coverage, mutation | [references/techniques.md](references/techniques.md) |
| Vitest, `node:test`, Jest, Playwright | [references/javascript.md](references/javascript.md) |
| pytest, Hypothesis, pytest-xdist, coverage | [references/python.md](references/python.md) |
| Go tests, `synctest`, fuzzing, benchmarks | [references/go.md](references/go.md) |
| `cargo test`, nextest, `insta`, `proptest` | [references/rust.md](references/rust.md) |
| JUnit 6, Gradle, Surefire, JaCoCo, PIT | [references/jvm.md](references/jvm.md) |
| xUnit v3, MSTest, MTP | [references/dotnet.md](references/dotnet.md) |

## Baseline

- Read manifest, test config, CI job, and two nearby tests first; check runner version and run touched tests.
- Test observable behavior at the lowest level; watch each new test fail once first.
- Prefer real collaborators and fakes; inject clocks, seed randomness, skip fixed sleeps.
- Run CI suite, lint, and typecheck; inspect snapshot diffs and strip `.only` or skips.

## Related skills

Use `debug` for flaky reproduction, bisection, and non-interactive debuggers.
