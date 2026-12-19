# Rust

Baseline targets: Rust 1.100.1 (stable), edition 2024, Cargo resolver 3, tokio 1.54.2, thiserror 2.0.21, anyhow 1.0.105.

## Target detection and edition 2024 rules

Read `edition` and `rust-version` in `Cargo.toml`, `rust-toolchain.toml` (nearest ancestor wins), `rustfmt.toml`, `clippy.toml`, `deny.toml`, `[lints]`/`[workspace.lints]` and CI workflows. Run `cargo check` early.

- New crates use `edition = "2024"` (makes resolver 3 default, preferring deps whose `rust-version` matches yours). Never bump `edition` or `rust-version` unasked (MSRV bump is a minor semver break); `clippy::incompatible_msrv` enforces `rust-version`. For requested edition upgrades run `cargo fix --edition` and review the diff.
- Edition 2024 breaking rules:
  - Return-position `impl Trait` (RPIT) captures all in-scope lifetimes by default; narrow with `+ use<..>` when needed.
  - `unsafe_op_in_unsafe_fn` warns by default (put explicit `unsafe {}` inside `unsafe fn`).
  - `extern` blocks must be `unsafe extern "C"`; `#[no_mangle]`, `#[export_name]`, `#[link_section]` must be `#[unsafe(no_mangle)]` etc.
  - `std::env::set_var` and `remove_var` are `unsafe` (only call before spawning threads).
  - References to `static mut` are deny-by-default; use atomics, `Mutex`, `OnceLock` or `LazyLock` (or `&raw mut` for C pointers).
  - `Future` and `IntoFuture` are in the edition 2024 prelude.

## Modern features and replacements

Respect `rust-version` before using newer items.

| Feature | Since | Replaces | Notes |
| --- | --- | --- | --- |
| `let` chains in `if` / `while` | 1.88 (ed. 2024) | Nested `if let` | Unavailable in edition 2021 |
| `if let` guards in `match` | 1.95 | Nested `if let` in arm | Not counted for exhaustiveness |
| `let ... else` | 1.65 | Early-return `match` | Keeps happy path flat |
| `async \|\| {}` and `AsyncFn` | 1.85 | `\|\| async move {}` | Can borrow captures |
| `async fn` in traits | 1.75 | `async-trait` crate | Not `dyn`-compatible; for public traits needing `Send` bounds use `trait-variant` |
| Trait upcasting | 1.86 | Manual `as_supertrait` | `&dyn Sub` -> `&dyn Super` (and `Arc`) |
| `LazyLock` / `LazyCell` | 1.80 | `lazy_static`, `once_cell` | `LazyLock` for `static`, `OnceLock` for runtime init |
| `use<..>` precise capturing | 1.82 | `Captures` / outlives trick | Pairs with ed. 2024 RPIT capture |
| `&raw const` / `&raw mut` | 1.82 | `addr_of!` / `addr_of_mut!` | Packed structs and raw static pointers |
| `get_disjoint_mut` | 1.86 | Index split tricks | Slices and `HashMap` |
| `Vec`/`HashMap::extract_if` | 1.87 / 1.88 | `retain` + side vec | Yields removed items |
| `Option::is_some_and` / `is_none_or` | 1.70 / 1.82 | `map_or(false/true, ...)` | |
| `slice::chunk_by`, `array_windows` | 1.77 / 1.94 | Manual grouping / `windows` indexing | `array_windows` yields `&[T; N]` |
| `cfg_select!` | 1.95 | `cfg-if` crate | |
| `assert_matches!` | 1.96 | `assert!(matches!(...))` | Import from `std::assert_matches` (not in prelude) |
| `[0; _]` inferred const len | 1.89 | Manual length repetition | |
| `#[expect(lint)]` | 1.81 | `#[allow(lint)]` | Warns when exception becomes dead |
| `core::error::Error` | 1.81 | `std`-only `Error` | Enables `no_std` error impls |
| Never type `!` stable | 1.100 | `Infallible` in `Result<T, !>` | `Infallible` is now an alias of `!` |
| `core::mem::DropGuard` | 1.100 | Custom rollback guard structs | `dismiss()` cancels cleanup |
| `Allocator`, `Vec::with_capacity_in` | 1.100 | Nightly `allocator_api` | Custom arenas/allocators only |
| `std::io::pipe`, `File::lock` | 1.87 / 1.89 | Helper crates | Prefer stdlib first |

## Errors, types and borrowing idioms

- Libraries: concrete error enum with `thiserror` 2.x (`#[error("...")]`, `#[from]` only when single-field, `#[source]` when carrying extra fields), marked `#[non_exhaustive]` if variants may grow, `Send + Sync`, lowercase `Display` without trailing punctuation. Never return `anyhow::Error` or `Box<dyn Error>` from public library APIs.
- Binaries/apps: `anyhow::Result`, `.context(...)`/`.with_context(|| ...)`, `bail!`, `ensure!`. Note `fn main() -> Result<(), E>` prints `Debug`, not `Display`; return `anyhow::Result` or print and return `ExitCode` for user-facing CLIs.
- Avoid `unwrap()`/`expect()` on external input (DoS panic in servers); keep `expect("proven invariant")` for verified invariants and tests.
- API conventions (Rust API Guidelines): getters omit `get_`; conversions follow `as_`/`to_`/`into_`; accept `&str`, `&[T]`, `&Path` (not `&String`/`&Vec`/`&PathBuf`); use `Cow<'a, str>` when usually borrowing; `std::mem::take`/`replace`/`Option::take` over cloning out of `&mut`; `Arc::clone(&x)` for clarity; `mismatched_lifetime_syntaxes` (1.89+) expects explicit `Iter<'_, T>` when hiding lifetimes.
- Use `entry` API for map upserts (avoids double hashing), `.collect::<Result<Vec<_>, _>>()` for fail-fast collection, and `BTreeMap` when deterministic order matters.

## Async and unsafe traps

- Do not use async for CPU-bound work or simple scripts; `std::thread::scope` (borrows non-`'static` data) is simpler. Libraries must not hardcode a runtime.
- Never block in async: offload blocking I/O to `tokio::task::spawn_blocking` and CPU work to `rayon` + oneshot channel.
- Never hold a `std::sync::Mutex` guard across `.await` (breaks `Send` and can deadlock); drop the guard before `.await`, or use `tokio::sync::Mutex` only when locking across `.await` is unavoidable.
- `tokio::select!` drops unfinished branches; use only cancel-safe futures (`read_exact` and `write_all` are not cancel-safe and can drop data). Manage task sets with `JoinSet`, shutdown with `tokio_util::sync::CancellationToken`, backpressure with bounded `mpsc`, and deadlines with `tokio::time::timeout`.
- Unsafe: set `unsafe_code = "forbid"` in `[lints.rust]` when unneeded. Keep each `unsafe` block minimal, wrap in a sound safe API, document `# Safety` on public `unsafe fn`s, and test with `cargo miri test` (nightly `miri` component) when available.

## Tooling, performance and supply-chain controls

- Formatting: `cargo fmt` follows Cargo edition; editors invoking `rustfmt` directly default to 2015, so keep `style_edition = "2024"` in `rustfmt.toml` if the project formats that way.
- Linting: configure in `[lints]` or `[workspace.lints]` (`[lints] workspace = true`), giving lint groups lower `priority` than per-lint overrides. Fail on warnings with `CARGO_BUILD_WARNINGS=deny` (Cargo 1.97+) or `cargo clippy -- -Dwarnings`. Never enable whole `clippy::restriction` or `nursery`.
- Cargo 1.100 supply-chain and hygiene features:
  - `cargo::unused_dependencies` warns by default (only fires when building every target, e.g. `cargo check --workspace --all-targets`).
  - Dependency cooldown in `.cargo/config.toml`: `[registry] global-min-publish-age = "3 days"`. Note `cargo install` ignores `min-publish-age`, so pin `cargo install crate@ver` or pass `--locked`.
  - Add deps with `cargo add` (respects `rust-version`), disable unneeded defaults (`default-features = false`), keep feature flags additive, and check `[workspace.dependencies]` inheritance after edition 2024 upgrades. Run `cargo deny check`.
- Security and perf: release builds have `overflow-checks = false` by default, so use `checked_*`/`saturating_*` and `TryFrom` (not `as`) on untrusted integers; cap lengths before `Vec::with_capacity`; never derive `Debug` on secret-holding types; call `BufWriter::flush()` explicitly because `drop` ignores errors; benchmark under `--release` (`criterion`/`divan`). `x86_64-unknown-linux-gnu` links with LLD by default since 1.90. Ask before adding `panic = "abort"` to release profiles.
