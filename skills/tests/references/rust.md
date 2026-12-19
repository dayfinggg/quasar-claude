# Rust

## Layout and edition 2024 traps

- Put shared integration-test helpers in `tests/common/mod.rs`, not `tests/common.rs` (Cargo compiles every `tests/*.rs` file as its own test crate).
- Integration tests cannot import a binary-only crate; keep testable logic in `src/lib.rs` with a thin `src/main.rs`.
- Return `Result<(), E>` from tests to use `?`, and assert on `Err(...)` values rather than `#[should_panic]`, which hides unrelated panics.
- Edition 2024 (Rust 1.85+): doctests compile into one combined binary; add `standalone_crate` only to a doctest that must run alone.
- Edition 2024: `std::env::set_var` and `remove_var` are `unsafe` and unsound across threads; `cargo test` shares one process across test threads, while `cargo-nextest` isolates each test in its own process.

## cargo test subset commands

Options before `--` go to Cargo; options after `--` go to `libtest`.

| Need | Command |
| --- | --- |
| Substring / exact / skip | `cargo test discount` (first positional only) / `cargo test -- --exact mod::tests::fn` / `cargo test -- --skip slow` |
| One integration file / lib / doctests / crate | `cargo test --test checkout` / `--lib` / `--doc` / `-p cart` |
| Ignored / live output / all binaries | `-- --include-ignored` / `-- --no-capture` (`--nocapture` deprecated) / `--no-fail-fast` |
| Shuffle order (nightly only) | `cargo test -- -Z unstable-options --shuffle` |

## cargo-nextest commands and CI archives

`cargo-nextest` 0.9.154 runs each test in its own process for isolation, timeouts, and retries, but skips doctests, so CI must also run `cargo test --doc`.

| Need | Command |
| --- | --- |
| Run all / profile / filterset | `cargo nextest run` / `--profile ci` (`NEXTEST_PROFILE=ci`) / `-E 'package(cart) and test(discount)'` |
| Reverse deps / exact / exclude | `-E 'rdeps(db-utils)'` / `-E 'test(=mod::tests::fn)'` / `-E 'not test(/slow_/)'` |
| No fail-fast / cap failures / repeat | `--no-fail-fast` / `--max-fail=3` / `--stress-count 100` |
| Flaky-test gating (0.9.131+) | `--retries 2 --flaky-result fail` (or `NEXTEST_FLAKY_RESULT=fail`) |
| Build once and shard in CI | `cargo nextest archive --archive-file tests.tar.zst`, then `cargo nextest run --archive-file tests.tar.zst --partition slice:1/4` |

Filter matchers in `-E`: `=` exact, `~` contains, `/regex/`, `#glob`. Prefer `--partition slice:` or `hash:` (`count:` is deprecated); archives omit source files so shard runners must check out the same commit. If using experimental run recordings, pin `nextest-version = "0.9.150"` or newer in `.config/nextest.toml` because 0.9.125 through 0.9.149 are affected by GHSA-vc25-qg58-w57c.

```toml
[profile.ci]
fail-fast = false
slow-timeout = { period = "60s", terminate-after = 3 }
leak-timeout = { period = "500ms", result = "fail" }

[profile.ci.junit]
path = "junit.xml"

[test-groups]
serial-db = { max-threads = 1 }

[[profile.default.overrides]]
filter = 'package(db-tests)'
test-group = 'serial-db'
```

Use `[test-groups]` to serialize only tests sharing an external resource instead of `--test-threads=1` globally. `leak-timeout` with `result = "fail"` catches child processes that leave stdout/stderr open (`LEAK`).

## Snapshots, proptest, coverage, and mutants

- `insta`: `cargo insta test --review` or `cargo insta review` reviews `.snap.new` files; `INSTA_UPDATE=auto` acts as `no` in CI; pass `--unreferenced=reject` for orphaned snapshots and `--test-runner nextest` for nextest.
- `proptest`: commit generated `proptest-regressions/` files next to source files so failing seeds replay first.
- `cargo-llvm-cov` 0.9.4: `cargo llvm-cov nextest --fail-under-lines 80` and `--lcov --output-path lcov.info`; `--continuous-mode` (0.9.4) captures coverage from crashed/killed processes.
- `cargo-mutants` 27.1: `cargo mutants --test-tool=nextest`, or `--in-diff git.diff` for PRs (exit codes: `2` survivors, `3` timeouts, `4` baseline failure, `5` diff mismatch).

## Outdated patterns

| Outdated | Current |
| --- | --- |
| `--nocapture` / `--partition count:` | `--no-capture` / `--partition slice:` or `hash:` |
| `tests/common.rs` for helpers | `tests/common/mod.rs` |
| `#[should_panic]` for fallible functions | return `Result` and assert on `Err` |
| Unwrapped `std::env::set_var` | `unsafe` block in edition 2024 or inject config |
| Global `--test-threads=1` | nextest `[test-groups]` on affected tests only |
