# Swift

These rules add to `core.md` for Swift code. Follow the Swift API Design Guidelines.

## Naming

- Aim for clarity at the call site. Include every word that removes ambiguity, and leave out words that repeat the type.
- Name a method with side effects as an imperative verb phrase and a method that returns a value as a noun phrase. For a mutating and non-mutating pair use forms such as `sort` and `sorted`.
- Name a parameter by its role, and read a call as a phrase, with argument labels that begin at the preposition where one fits.
- A boolean property reads as an assertion, as in `isEmpty`, and a factory method begins with `make`.
- Name a protocol that describes what a thing is as a noun, and one that describes a capability with `able`, `ible`, or `ing`.

## Types and values

- Prefer a `struct` and value semantics, and use a `class` where identity or shared mutable state is needed.
- Declare with `let`, and use `var` where the value changes.
- Model alternatives as an `enum` with associated values, and switch over it with no `default`, so a new case fails to compile until it is handled.
- Mark members `private` or `fileprivate` unless other code needs them, and mark a class `final` unless it is designed for subclassing.

## Optionals and errors

- Unwrap with `if let`, `guard let`, or `??`. A forced unwrap with `!`, `try!`, or `as!` crashes on the case nobody expected.
- Leave early with `guard`, so the main path is not nested.
- Throw an error type that conforms to `Error` for a failure that a caller can expect, and handle it at the level that can act on it. Do not empty a `catch` or hide the failure with `try?` where the caller must know.

## Concurrency and memory

- Use `async` and `await` with structured tasks, and check for cancellation in long work.
- Protect shared mutable state with an `actor`, and put code that updates the interface on `@MainActor`.
- Capture `self` weakly in a closure that the object itself retains, to avoid a retain cycle.

## Tools

Use what the project has configured. The usual set is `swift-format` or SwiftLint, and Swift Testing or XCTest for tests.
