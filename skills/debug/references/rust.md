# Rust diagnostics

Rust 1.100 baseline ([release notes](https://doc.rust-lang.org/stable/releases.html)). Check `rustc -V` and `rust-toolchain.toml` before assuming recent behavior.

## Backtraces and toolchain changes

- Set both `RUST_BACKTRACE=1` (or `full`) and `RUST_LIB_BACKTRACE=1` for returned errors (e.g. `anyhow`), because `RUST_LIB_BACKTRACE` independently controls `std::backtrace::Backtrace::capture()`.
- Rust 1.91+ prints thread IDs in panic messages.
- Rust 1.92+ generates unwind tables by default with `-C panic=abort` on Linux (`-C force-unwind-tables=no` disables), so backtraces work under `panic = "abort"`.
- Rust 1.97+ defaults to v0 symbol mangling; older debuggers or profilers showing `_RNv...` need a tool update rather than code changes.
- Rust 1.99+ disables Cargo incremental compilation automatically when `CI` is set, altering CI vs local timings.
- Rust 1.100+ uses a new Cargo intermediate build layout; locate artifacts via Cargo JSON messages instead of hardcoded `target/` paths. Cargo 1.100 also adds `[lints.cargo]` including `cargo::unused_dependencies`.

## Release-only bugs

Debug builds enable integer overflow checks and `debug_assert!`, while release builds disable both. When bugs appear only in `--release`, test wrapping arithmetic or side effects in `debug_assert!` by temporarily adding:

```toml
[profile.release]
overflow-checks = true
debug-assertions = true
debug = "line-tables-only"
```

## Tests and tracing

```sh
cargo test parser::tests::empty -- --exact --no-capture
cargo test -- --test-threads=1
cargo nextest run --retries 2 --no-capture -E 'test(empty)'
RUST_LOG='my_crate[checkout{order_id=42}]=debug' cargo run
```

`--no-capture` replaces deprecated `--nocapture`. Test shuffling requires nightly (`-Z unstable-options --shuffle` and `--shuffle-seed`). `cargo-nextest` runs every test in its own process and flags flaky retries, but skips doctests (run `cargo test --doc` separately).

In `RUST_LOG` filters, replace crate hyphens with underscores (`my_crate`) and filter by span fields under load. Avoid interactive `tokio-console` without a terminal.

## Miri, sanitizers, and loom

Run Miri on reduced `unsafe` cases to catch UB, aliasing violations, leaks, and data races (most FFI and networking are unsupported):

```sh
rustup +nightly component add miri
MIRIFLAGS="-Zmiri-many-seeds=0..32 -Zmiri-tree-borrows -Zmiri-backtrace=full" cargo +nightly miri test parser::tests
```

Sanitizers are nightly-only ([sanitizer flags](https://doc.rust-lang.org/beta/unstable-book/compiler-flags/sanitizer.html)); pass `--target` explicitly so Cargo does not instrument build scripts or proc macros:

```sh
RUSTFLAGS=-Zsanitizer=address cargo +nightly test -Zbuild-std --target x86_64-unknown-linux-gnu
RUSTFLAGS=-Zsanitizer=thread cargo +nightly test -Zbuild-std --target x86_64-unknown-linux-gnu
```

For small concurrent structures, `loom` checks interleavings exhaustively under `RUSTFLAGS="--cfg loom" LOOM_MAX_PREEMPTIONS=3 cargo test --release --test queue_loom`.

## Profiling, heap, and dependencies

```sh
perf record -g ./target/release/app && perf report --stdio
CARGO_PROFILE_RELEASE_DEBUG=true cargo flamegraph --bench parse -o flame.svg
cargo tree -d
cargo tree -e features -i tokio
cargo build --timings
```

Prefer `perf report --stdio` for text output; `samply record` starts a local web server and opens Firefox Profiler in a browser ([samply](https://github.com/mstange/samply)). For heap leaks, use `dhat-rs` (`dhat-heap.json`) or Linux `heaptrack` with `heaptrack_print`.

`cargo tree -d` diagnoses duplicate-version type mismatches; `-e features -i <crate>` shows what enabled a feature. Use `cargo bisect-rustc` for compiler regressions.
