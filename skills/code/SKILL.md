---
name: code
description: "Guides idiomatic, secure code across languages, covering runtime version checks, module boundaries, API contracts, error models, performance, and supply-chain checks for TS/JS, Python, Go, Rust, Java, Kotlin, C#, C/C++, PHP, and Swift. Triggers when writing, refactoring, reviewing code, or changing dependencies."
---

# Code

Resolve every `references/` and `scripts/` path from the directory containing this `SKILL.md` (not the repo cwd). Detailed checklists, recipes, and tables live only in the linked files below, so read every matching reference before editing or running commands.

## Read before acting

Combine the language file with `api-and-errors.md` and `security-and-dependencies.md` when touching public surfaces, boundaries, errors, or packages.

| Task involves | Read |
| --- | --- |
| APIs, errors, retries, events, CLIs, boundaries | [references/api-and-errors.md](references/api-and-errors.md) |
| Untrusted input, auth, secrets, logging, dependencies | [references/security-and-dependencies.md](references/security-and-dependencies.md) |
| Unlisted language | [references/style-guides.md](references/style-guides.md) |
| TypeScript, JavaScript, Node.js, Deno, Bun | [references/typescript-javascript.md](references/typescript-javascript.md) |
| Python | [references/python.md](references/python.md) |
| Go | [references/go.md](references/go.md) |
| Rust | [references/rust.md](references/rust.md) |
| Java | [references/java.md](references/java.md) |
| Kotlin (JVM, Android, Multiplatform) | [references/kotlin.md](references/kotlin.md) |
| C# and .NET | [references/csharp.md](references/csharp.md) |
| C or C++ | [references/c-cpp.md](references/c-cpp.md) |
| PHP | [references/php.md](references/php.md) |
| Swift | [references/swift.md](references/swift.md) |

## Baseline

- Read manifests, lockfiles, toolchain pins, and linter configs first; target the declared floor version and match surrounding idioms.
- Handle each error once without logging and rethrowing, fail fast on broken invariants, and fail closed on security errors.
- Format changed files, run linter, type checker, and targeted tests, and inspect the diff before finishing.

## Related skills

Use `database` for SQL and schemas, `debug` for failing behavior, and `tests` for test strategy.
