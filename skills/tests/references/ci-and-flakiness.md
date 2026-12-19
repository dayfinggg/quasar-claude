# CI and flakiness

## CI order shuffling and stress flags

For root-cause flaky reproduction (`scripts/repeat.py`), bisection, three-hypothesis audits, and non-interactive debuggers, use the `debug` skill. Configure CI order shuffling and stress flags to surface order coupling before merge.

| Tool | Repeat single test | Shuffle order and seed |
| --- | --- | --- |
| Vitest 5 | `vitest run path -t name --repeats 100` | `--sequence.shuffle`, `--sequence.seed=<n>` |
| `node:test` | shell loop with `--test-name-pattern=...` | `--test-randomize`, `--test-random-seed=<n>` (26.1+; incompatible with `--watch` and `--test-rerun-failures`) |
| Playwright 1.66 | `npx playwright test --repeat-each 100` | `--shuffle [seed]` (1.64+) |
| pytest 9 | `pytest-flakefinder` if installed | `pytest-randomly` (`--randomly-seed=<n>`) if installed |
| Go 1.27 | `go test -run '^TestName$' -count=200` | `-shuffle=on`, replay with `-shuffle=<seed>` |
| nextest | `cargo nextest run --stress-count 200` | process per test isolates most order coupling |
| `cargo test` | shell loop over filtered binary | `cargo test -- -Z unstable-options --shuffle` (nightly) |
| JUnit 6 | temporary `@RepeatedTest(200)` | `@TestMethodOrder(MethodOrderer.Random.class)` |

## Non-sleeping waits and fake clocks

Fixed sleeps break on slow CI hosts and waste time on fast ones; poll observable state or advance a virtual clock instead.

| Tool | Polling helper | Fake clock or timer API |
| --- | --- | --- |
| Vitest 5 | `expect.poll(() => val)`, `vi.waitFor(cb)` | `vi.useFakeTimers()`, `vi.setSystemTime(...)`, `vi.advanceTimersByTimeAsync(ms)` (mocks `Temporal` in 5.0+) |
| `node:test` | `t.waitFor(fn, { interval, timeout })` | `t.mock.timers.enable({ apis: ['setTimeout', 'Date'], now })`, `tick(ms)`, `runAll()`, `setTime(ms)` |
| Playwright | web-first assertions (`await expect(loc).toHaveText(...)`) | `page.clock` |
| Go 1.25+ | `synctest.Wait()` or closed channel | `synctest.Test`; 1.27 adds `synctest.Sleep(d)` and in-memory `httptest.NewTestServer` |
| Rust | channel or condition with timeout | injected clock trait, or `tokio::time::pause()` in Tokio |
| JVM / .NET | injected executor or `CancellationToken` | injected `java.time.Clock` / `FakeTimeProvider` (`Microsoft.Extensions.TimeProvider.Testing`) |

## CI defaults and forbidding focused tests

Export `CI=true` in custom pipelines because runners check it to stop watch mode and snapshot writes. Block `.only` markers so a focused test cannot silence the suite.

| Tool | Effect of `CI` env var | Forbid focused tests |
| --- | --- | --- |
| Vitest 5 | run mode, `allowOnly: false`, snapshot `update` acts as `none`, headless browser | default in CI (`allowOnly: !process.env.CI`) |
| Jest 30 | pass `--ci` explicitly so missing snapshots fail instead of writing | lint rule such as `jest/no-focused-tests` |
| Playwright | no automatic change; config reads `process.env.CI` | `--forbid-only` or `forbidOnly: !!process.env.CI` |
| `node:test` | no automatic change | `--test-forbid-only` (26.14+) |
| pytest 9 | requires non-empty `CI` or `BUILD_NUMBER` (disables assertion truncation) | no focus marker in runner |
| Hypothesis | loads `ci` profile (`derandomize=True`, `deadline=None`, no DB, `print_blob=True`, suppresses `too_slow`) | n/a |
| `insta` | `INSTA_UPDATE=auto` acts as `no` | n/a |

## Reports, sharding, affected selection, and caching

Run the same project script in CI as locally and upload machine-readable reports plus failure artifacts (traces, screenshots, logs). Use affected-test filters for fast local or PR feedback, keeping full runs on main because filters miss indirect config or data changes.

| Tool | Report and sharding | Affected selection and cache traps |
| --- | --- | --- |
| Vitest 5.1 | `--reporter=default --reporter=junit` (`.vitest/junit/output.xml`; auto `github-actions`); `--reporter=blob --shard=1/3` then `vitest --merge-reports` | `--changed origin/main`, `vitest related <files> --run`, `--since-last-run` (5.1, no Git); local caches do not help cold CI |
| `node:test` | `--test-reporter=junit --test-reporter-destination=junit.xml` + `spec` to `stdout`; `--test-shard=1/3` | `--test-rerun-failures .test-state.json` (24.7+) |
| Playwright 1.66 | `--reporter=junit` (1.66 adds `fileRoot`, `addFileAttribute`); `--shard=1/3` + merge blob reports | `--only-changed [ref]`; project `webServer` (1.66) skips unselected project servers |
| pytest 9.2 | `--junitxml=report.xml`; `pytest -n auto` (`pytest-xdist`) per machine | pass `--cache-clear` in CI for `.pytest_cache`; 9.2 uses PEP 552 source-hash `.pyc` rewrite cache across fresh checkouts |
| Go 1.27 | `go test -json ./...` (1.27 adds `OutputType`); split packages across jobs | `go test` caches only with cacheable flags; use `-count=1` when untracked fixtures change |
| nextest | `[profile.ci.junit] path = "junit.xml"`; `cargo nextest archive` + `--partition slice:1/3` (`count:` deprecated) | `-E 'rdeps(crate)'`; archives omit source so shard runners must check out the same commit |
| Gradle / Maven | XML by default (`build/test-results`, `target/surefire-reports`); Gradle `maxParallelForks` | Gradle up-to-date checks skip unchanged test tasks |
| xUnit v3 4.0 | `--report-xunit-junit` or `--report-xunit-trx` (renamed in 4.0) | split assemblies or `--filter-trait` across jobs |

## Retries and flaky-test gating

- nextest: `--retries 2` flags retry passes as `FLAKY`; `--flaky-result fail` (0.9.131+) or `NEXTEST_FLAKY_RESULT=fail` fails the build on flaky passes. Scope retries via `[[profile.ci.overrides]]`.
- Playwright 1.66: `--fail-on-flaky-tests` fails on flakes; `retries` accepts error-regex rules and `retryStrategy: 'deferred'` runs retries in parallel after the first pass.
- Vitest 5: combine `--retry.count <n>` with `--retry.condition <regex>` to retry only matching infrastructure errors.
- pytest 9: `strict_xfail = true` (or `strict = true`) fails when a quarantined `xfail` test starts passing so dead quarantines get removed.
