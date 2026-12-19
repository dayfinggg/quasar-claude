# Security and dependency hygiene

## OWASP Top 10 (2025) priorities

The OWASP Top 10:2025 places Broken Access Control (now absorbing SSRF) at A01, Security Misconfiguration at A02, Software Supply Chain Failures at A03, Cryptographic Failures at A04, Injection at A05, Insecure Design at A06, Authentication Failures at A07, Software or Data Integrity Failures at A08, Security Logging and Alerting Failures at A09, and Mishandling of Exceptional Conditions at A10. Enforce object-level authorization on the server for every resource ID using the verified session identity (never a request field), deny by default, and add a cross-user authorization test for endpoints.

## Injection and boundary traps

Validation uses allowlists and size caps before buffering, but validation alone does not stop injection because valid text contains quotes and punctuation. Use safe APIs that separate data from code; escape only when no parameterized API exists.

| Sink | Safe API | Trap |
| --- | --- | --- |
| SQL values | Parameterized queries or bound query builder | String formatting; stored procedures that build dynamic SQL are still injectable |
| SQL identifiers (column, sort) | Map input to a fixed allowlist or enum | Binding does not work on identifiers |
| Shell commands | Spawn with argument array and no shell | Passing user text into a shell string |
| HTML | Context-aware auto-escaping template or vetted sanitizer | `innerHTML`, `dangerouslySetInnerHTML`, marking raw input safe |
| NoSQL / LDAP / XPath | Typed filter builders | Accepting raw request objects (such as `{ "$ne": null }`) as query filters |
| User regex | Escape with `RegExp.escape` or avoid dynamic patterns; bound input and timeout | Compiling untrusted patterns causes ReDoS |
| Templates | Fixed template with data variables | Rendering user-supplied template strings (SSTI) |

## Passwords, secrets and cryptography

- Password hashing (OWASP Password Storage Cheat Sheet): use Argon2id with at least 19 MiB memory, 2 iterations and parallelism 1. Fall back to scrypt when Argon2id is unavailable, bcrypt (work factor >= 10, beware its 72-byte truncation and NUL-byte stop) only for legacy systems, and PBKDF2-HMAC-SHA256 with at least 600,000 iterations only when FIPS-140 compliance is required.
- Compare tokens and MACs in constant time and generate unguessable values with the platform CSPRNG, never a general PRNG or UUIDv4.
- Keep secrets out of source, tests, fixtures, logs, URL query strings and client bundles. Prefer a secret store or mounted secret files over environment variables where available, because environment variables leak into child processes, crash dumps and diagnostics. Treat any secret committed to Git as compromised even after deletion.

## SSRF, deserialization and path traversal

- SSRF: do not fetch arbitrary user URLs; match hosts against an allowlist, reject parser disagreement, disable automatic redirects, and prevent DNS rebinding by resolving once, verifying the IP is outside private and link-local ranges, and connecting to that resolved IP.
- Deserialization: never deserialize untrusted input with formats that instantiate arbitrary types (Python `pickle` and unsafe PyYAML `yaml.load`, Java `ObjectInputStream`, .NET `BinaryFormatter`, PHP `unserialize`). Use data-only formats such as JSON mapped to known types.
- Files and archives: resolve user-influenced paths inside a fixed base directory (or use rooted APIs such as Go `os.Root`), generate storage filenames rather than keeping client names, verify size before buffering and real MIME type after, and guard archive extraction against `..` zip-slip entries.

## Errors and logging hygiene

OWASP A10:2025 targets failing open, swallowing errors and leaking internals. Fail closed on authorization or validation errors, return a generic client message with a correlation ID, and keep stack traces server-side. Never log session IDs, tokens, passwords, connection strings, encryption keys, payment data or secrets in query strings; use structured logging with redaction and encode user values to prevent log injection.

## Dependency selection and supply-chain controls

- Prefer the standard library or an existing dependency before adding a package. Verify exact package name and repository URL against typosquatting, recent maintenance (activity within 12 months), compatible license, runtime support, and transitive footprint.
- Install through the project's package manager so manifest and lock file stay in sync; put build and test tools in dev or dependency groups, and remove a dependency in the same change that removes its last import.
- Disable install-time lifecycle scripts by default where supported (`pnpm` blocks them unless listed in `allowBuilds` with `strictDepBuilds`, `npm --ignore-scripts`), and never pipe remote install scripts into a shell.
- Use release cooldowns where the package manager supports them to avoid freshly published compromised releases: `minimumReleaseAge` in `pnpm-workspace.yaml` (default 1440 minutes / 1 day, stricter 10080 / 1 week; plus `trustPolicy: no-downgrade`), `minimumDependencyAge` in `deno.json`, `exclude-newer` in `uv` (accepts friendly durations like `"1 week"`), and `[registry] global-min-publish-age = "3 days"` in `.cargo/config.toml` (Cargo 1.100+).
- Commit lock files for applications and services; review lock-file diffs for unexpected transitive packages or registry URLs.

## Ecosystem CI lock, audit and cleanup commands

| Ecosystem | Frozen / locked CI install | Vulnerability audit | Unused dependency check |
| --- | --- | --- | --- |
| npm | `npm ci` | `npm audit` | `knip` |
| pnpm | `pnpm install --frozen-lockfile` | `pnpm audit` | `knip` |
| Python (uv) | `uv sync --locked` (`uv lock --check`) | `pip-audit` | `deptry` |
| Go | `go mod verify` (with `go.sum`) | `govulncheck ./...` (reachability-aware) | `go mod tidy` |
| Rust | `cargo build --locked` | `cargo audit` / `cargo deny check` | `cargo::unused_dependencies` (1.100+) or `cargo machete` |
| .NET | `dotnet restore --locked-mode` | NuGet Audit on restore (`NU1901`-`NU1904`), `dotnet package update --vulnerable` | framework pruning (`net10.0`+) |
| PHP | `composer install` | `composer audit --locked --abandoned=fail` | composer / static analysis |
