---
name: code
description: "Guides idiomatic, secure code across languages, covering runtime version checks, module boundaries, API contracts, error models, performance, and supply-chain checks for TS/JS, Python, Go, Rust, Java, Kotlin, C#, C/C++, PHP, and Swift. Triggers when writing, refactoring, reviewing code, or changing dependencies."
---

# Code

## Establish the target first

Read manifests, lock files, toolchain pins, linter configs, and CI workflows before the first edit for the target language/runtime floor, formatter config, linter rules, and test command. Target the declared floor version even when a newer idiom exists, match the surrounding idiom in existing files, and fall back to the ecosystem default from the matching language reference when unset. Check current release notes when a change depends on a recent version boundary.

## Architecture and contract cues

- Make illegal states unrepresentable by replacing status flags plus conditional optional fields with tagged unions, sealed hierarchies, or enums carrying data; skip heavy typestate where the type system makes it noisy.
- Apply dependency inversion only at volatile edges (database, network, clock, randomness, vendor SDK) using consumer-owned interfaces.
- Enforce modular-monolith boundaries with tooling rather than convention (`internal/` in Go, workspace crates in Rust, `internal` visibility in .NET, JPMS or ArchUnit in Java, `import-linter` in Python, TypeScript project references or import lints, Packwerk in Rails).
- Use a transactional outbox when a database write and a published event must not diverge, and append units to bare numbers (`timeoutMs`, `sizeBytes`) when types omit them.
- Keep one response and error envelope per API surface, fail fast on broken invariants, handle each error once (never log and rethrow), and fail closed when a security check errors.
- Default to clear efficient forms (hash lookups, batched queries, streaming or keyset pagination, reused clients with timeouts, bounded concurrency, no blocking calls on async runtimes); profile before further optimization.

## Verification sequence

1. Run the project formatter on changed files only so diffs stay focused.
2. Run the linter and type checker, fixing new warnings rather than suppressing them.
3. Run targeted tests after each vertical slice and the wider suite at the end.
4. Inspect the diff for dead code, leftover debug output, unhandled boundary errors, leaked secrets, and test-only logic.

## Reference files

Open only the files matching the task.

| File | Read when |
| --- | --- |
| [references/api-and-errors.md](references/api-and-errors.md) | Designing public functions, HTTP endpoints, event schemas, CLIs, error types, or retry logic |
| [references/security-and-dependencies.md](references/security-and-dependencies.md) | Handling untrusted input, queries, shell calls, files, URLs, secrets, passwords, logging, or packages |
| [references/style-guides.md](references/style-guides.md) | Working in a language without a dedicated reference below |
| [references/typescript-javascript.md](references/typescript-javascript.md) | TypeScript, JavaScript, Node.js, Deno, or Bun |
| [references/python.md](references/python.md) | Python |
| [references/go.md](references/go.md) | Go |
| [references/rust.md](references/rust.md) | Rust |
| [references/java.md](references/java.md) | Java |
| [references/kotlin.md](references/kotlin.md) | Kotlin on JVM, Android, or Multiplatform |
| [references/csharp.md](references/csharp.md) | C# and .NET |
| [references/c-cpp.md](references/c-cpp.md) | C or C++ |
| [references/php.md](references/php.md) | PHP |
| [references/swift.md](references/swift.md) | Swift |
