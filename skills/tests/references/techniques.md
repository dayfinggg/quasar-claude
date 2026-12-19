# Property-based, snapshot, coverage, and mutation tools

## Property-based testing tools and pitfalls

Generate valid inputs with combinators instead of heavy `.filter(...)` predicates so generation does not stall or abort. Commit every failing counterexample as a regression case instead of relying on local caches. Use stateful model-based testing (Hypothesis `RuleBasedStateMachine`, fast-check commands, proptest state machines) for sequence-dependent APIs.

| Stack | Tool and line | Non-obvious behavior and pitfalls |
| --- | --- | --- |
| Python | Hypothesis 6.177 | `@given(...)` + `@example(...)`. `CI` env activates `ci` profile. Passing `--hypothesis-seed` with `derandomize=True` warns in 6.177. HypoFuzz merged in 6.171 (`pip install "hypothesis[fuzz]"`, `hypothesis fuzz`) |
| JS / TS | fast-check 5.0 | Requires Node.js 22.12+ and TypeScript 5.8+. `fc.assert` always returns `Promise<void>` and must be awaited; `fc.property` replaces deprecated `fc.asyncProperty`. `@fast-check/vitest` integrates with Vitest |
| Go | `testing.F` | `go test -fuzz='^FuzzName$' -fuzztime=60s ./pkg` requires one package and one fuzz target; failing inputs save in `testdata/fuzz/<Name>/` and replay in every plain `go test` |
| Rust | `proptest` | Commit generated `proptest-regressions/` files next to source files so failing seeds replay first; crate is in passive maintenance |
| JVM | `jqwik` 1.10.2 | Built on JUnit Platform 1.x (not JUnit 6), future releases uncertain, and 1.10+ carries an Anti-AI usage clause; ask the user before adding it |
| .NET | `FsCheck` 3.6 / `CsCheck` 5.0 | Use `FsCheck.Xunit.v3` for xUnit v3 (`FsCheck.Xunit` is v2-only); `CsCheck` is framework-agnostic and prints replay seeds |

## Snapshot update modes and CI traps

Use inline snapshots for short outputs, scrub volatile fields (timestamps, IDs) with fake clocks or matchers/redactions, and filter to the changed test before passing an update flag so unrelated regressions are never accepted.

| Tool | Local update command | CI behavior and version traps |
| --- | --- | --- |
| Vitest 5.1 | `vitest run -u` (updates changed, deletes obsolete); `--update=new` (missing only); watch key `i` reviews interactively (5.1) | Truthy `CI` makes unset `update` act as `none`. Unawaited async snapshot assertions (`toMatchFileSnapshot`) fail in 5.0+. Concurrent tests must use `expect` from the local test context |
| Jest 30 | `jest -u` or `--updateSnapshot` | Pass `--ci` explicitly so missing snapshots fail instead of writing |
| `node:test` | `node --test --test-update-snapshots` | `t.assert.snapshot` and `t.assert.fileSnapshot` are stable (no experimental flag); never written without update flag |
| Playwright 1.66 | `npx playwright test -u` (`all`, `changed`, `missing`, `none`, `default`) | Since 1.64, `--update-snapshots=missing` passes runs that only create missing snapshots; avoid passing `missing` unintentionally in strict CI |
| `insta` (Rust) | `cargo insta test --review` or `cargo insta review` | `INSTA_UPDATE=auto` acts as `no` in CI; pass `--unreferenced=reject` to fail on orphaned `.snap` files and `--test-runner nextest` for nextest |
| pytest | none built in | Reuse an existing repo plugin such as `syrupy` before adding a dependency |

## Coverage tools and version traps

Enable branch coverage where supported, review uncovered branches on changed lines, and exclude generated or unreachable code in config rather than writing hollow tests.

| Stack | Tool and command | Version-specific traps |
| --- | --- | --- |
| Vitest 5 | `vitest run --coverage.enabled` (`@vitest/coverage-v8` default, AST-based since 4.0) | `coverage.all` removed in 4.0; set `coverage.include` to report untested files. Use `--coverage.enabled` alongside other `--coverage.*` flags |
| `node:test` | `node --test --experimental-test-coverage` | Experimental; thresholds via `--test-coverage-{lines,branches,functions}`. Add `--test-coverage-include-all` (26.7+) for untested files |
| Python | `coverage.py` 7.18 + `pytest-cov` 7.1: `pytest --cov=src --cov-branch --cov-fail-under=80` | `pytest-cov` 7 dropped automatic subprocess measurement; set `patch = ["subprocess"]` under `[tool.coverage.run]`. `coverage.py` 7.18 accepts glob patterns in `[run] source` |
| Go | `go test -cover -coverprofile=cover.out -coverpkg=./... ./...` | `go tool cover -html=cover.out`; `-covermode=atomic` is automatic with `-race` |
| Rust | `cargo-llvm-cov` 0.9.4: `cargo llvm-cov nextest --fail-under-lines 80` | Export LCOV via `--lcov --output-path lcov.info`; 0.9.4 adds `--continuous-mode` for crashed/killed processes |
| JVM | JaCoCo 0.8.16 (`jacoco` Gradle plugin or `jacoco-maven-plugin`) | Officially supports Java 27, experimentally supports Java 28 class files |
| .NET (MTP) | `Microsoft.Testing.Extensions.CodeCoverage`: `dotnet test --coverage --coverage-output-format cobertura` | Formats: `coverage`, `xml`, `cobertura`. For Coverlet under MTP, use `coverlet.MTP` (`--coverlet`); `coverlet.collector` and `coverlet.msbuild` do not work under MTP |

## Mutation testing tools and diff scoping

Run mutation testing only on deterministic suites and scope it to critical modules, PR diffs, or scheduled jobs; inspect survivors to filter out equivalent mutants before adding tests.

| Stack | Tool | Command and non-obvious behavior |
| --- | --- | --- |
| JS, TS, C#, Scala | Stryker | `npx stryker run` (StrykerJS) or `dotnet stryker` (Stryker.NET) |
| Java | PIT 1.31 | `mvn -DwithHistory test-compile org.pitest:pitest-maven:mutationCoverage` (Java 17+) |
| Python | `mutmut` 3.10 | `mutmut run`, then `mutmut browse`; configure `[tool.mutmut]` in `pyproject.toml`; resumes interrupted runs |
| Rust | `cargo-mutants` 27.1 | `cargo mutants --test-tool=nextest`, or `cargo mutants --in-diff git.diff` for PRs. Exit codes: `2` surviving mutants, `3` timeouts, `4` baseline failed, `5` diff mismatch. In 27.0+, CLI `--file`/`--exclude` combine with config rather than replacing it |

## Test design and double discipline

- Put each check at the lowest confident level: sociable unit tests with real collaborators for logic, narrow integration tests against real databases/serialization/HTTP boundaries, and minimal E2E tests for critical paths. Omit tests for trivial getters, constants, and third-party behavior.
- Use straight-line arrange-act-assert bodies and table-driven cases; derive expected values from requirements. Use Canon TDD when requirements are clear, characterization tests before refactoring undocumented legacy code, outside-in acceptance tests for large changes, and differential tests for behavior-preserving migrations.
- Prefer real collaborators first, then contract-tested fakes, then stubs, and mock verification only when the call itself is the behavior. Prefer dependency injection over module patching, and patch at the lookup site rather than the definition site.
