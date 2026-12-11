# Rust

These rules add to `core.md` for Rust code. Follow the Rust API Guidelines, format with `rustfmt`, and keep the code free of Clippy warnings.

## Errors

- Return `Result` for a failure that a caller can expect, and pass it up with `?`. Keep `panic!` for a broken invariant, which is a bug.
- Do not call `unwrap` in library or production paths. Use `expect` with a message that states why the value must be present, only where the logic guarantees it.
- In a library define an error enum that implements `std::error::Error`, by hand or with the crate the project uses for that. In an application a general error type with added context is enough.
- Convert between error types with `From`, so `?` does the mapping.

## Ownership and types

- Borrow in parameters where the function only reads, as in `&str` for `&String`, `&[T]` for `&Vec<T>`, and `&Path` for `&PathBuf`, and take ownership where the function keeps the value.
- Do not clone to quiet the borrow checker before you have looked for a borrow that works. A clone in a hot loop is a cost that the type system hides.
- Wrap a primitive that carries meaning in a newtype, and express a choice with an enum, where a `bool` or an `Option` parameter would leave the call site unclear.
- Keep struct fields private and validate in the constructor, so a value of the type is always valid.
- Derive the common traits where they make sense, which are `Debug`, `Clone`, `PartialEq`, `Eq`, `Hash`, and `Default`.
- Name conversions by cost, with `as_` for a free borrow, `to_` for an expensive conversion, and `into_` for one that consumes the value. Leave `get_` off getters.

## Idioms

- Match exhaustively and avoid a catch-all arm on your own enums, so a new variant fails to compile until every match handles it.
- Prefer iterator chains to index loops, and `if let` or `let else` to a `match` with one useful arm.
- Keep `unsafe` in the smallest block and wrap it in a safe interface.
- In async code do not hold a standard mutex guard across an `await`, and move blocking work to the runtime's blocking pool.
- Enable only the crate features you use, and check that a new dependency is maintained.

## Tools

Use what the project has configured. The usual set is `cargo fmt`, `cargo clippy` with warnings denied, and `cargo test`.
