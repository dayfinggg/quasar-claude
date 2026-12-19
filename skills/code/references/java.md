# Java

Baseline targets: JDK 25 (LTS), JDK 26, JDK 27, JDK 28 (check release notes for final JEPs), Gradle 9.9.4, JUnit 6.1.3, Error Prone 2.54.0, NullAway 0.14.4, google-java-format 2.0.0.

## Target detection and release boundaries

Check Maven `maven.compiler.release` (`<release>`), Gradle `java { toolchain { languageVersion = JavaLanguageVersion.of(N) } }`, `.java-version`/`.sdkmanrc`/`mise.toml`, and CI/Dockerfile tags. Always use `--release` instead of `-source`/`-target` so the compiler rejects stdlib APIs absent on the target JDK. Use `./mvnw` or `./gradlew` rather than global binaries. Default new projects to JDK 25 LTS (next LTS is JDK 29 in Sep 2027); keep libraries on the lowest JDK consumers need (often 17 or 21).

| JDK | Final features that change idioms |
| --- | --- |
| 16-17 | Records, pattern `instanceof`, sealed classes |
| 21 (LTS) | Pattern `switch`, record patterns, virtual threads, sequenced collections (`getFirst`/`getLast`/`reversed`) |
| 22-23 | Unnamed variables `_`, multi-file `java` source launch, FFM API, Markdown Javadoc (`///`) |
| 24 | Stream Gatherers (`Gatherers.windowFixed`/`windowSliding`/`mapConcurrent`), Class-File API, virtual threads no longer pin on `synchronized` (JEP 491), Security Manager permanently disabled |
| 25 (LTS) | `ScopedValue`, flexible constructor bodies (statements before `super`/`this`), compact source files (`void main()`), `import module`, KDF API, compact object headers (product), AOT cache ergonomics (`-XX:AOTCacheOutput`/`-XX:AOTCache`) |
| 26 | HTTP/3 in `HttpClient` (opt-in `HTTP_3`), warnings on reflective `final`-field mutation (JEP 500), Applet API removed |
| 27 | G1 default GC in all environments (JEP 523), Compact Object Headers default (JEP 534), Post-Quantum Hybrid TLS 1.3 (JEP 527) |

Preview trap: never use preview features or add `--enable-preview` unless the project already enables them. Through JDK 27, Structured Concurrency (`StructuredTaskScope`, 7th preview; final in JDK 28 JEP 543), PEM encodings (final in JDK 28 JEP 542), Primitive Patterns (5th preview), Lazy Constants (3rd preview) and Vector API (incubator) are not final in any released JDK. Value Objects (JEP 401) and Simple JSON API (JEP 540) are preview/incubator in JDK 28.

## Outdated patterns and replacements

| Old | Modern | Applies when |
| --- | --- | --- |
| Boilerplate DTO / Lombok `@Value` | `record` (validate and `List.copyOf` in compact constructor) | Immutable carrier, not a mutable framework/JPA entity; match existing Lombok if present |
| Visitor / `instanceof` chains | `sealed interface` + records + exhaustive `switch` (omit `default`, use `when` guards and `_`) | Closed variant set, JDK 21+ |
| Static validation helper inside `super(...)` | Validate before `super(...)` in flexible constructor body | JDK 25+ |
| Fixed thread pool for blocking I/O | `Executors.newVirtualThreadPerTaskExecutor()` (or `spring.threads.virtual.enabled=true`) | I/O-bound high concurrency, JDK 21+ |
| Rewriting `synchronized` to `ReentrantLock` solely for virtual threads | Keep `synchronized` | JDK 24+ (still use `ReentrantLock` around blocking calls on JDK 21-23) |
| `ThreadLocal` for immutable request context | `ScopedValue` | JDK 25+ |
| `Date`, `Calendar`, `SimpleDateFormat` | `java.time` + shared `DateTimeFormatter` | Always |
| `Collectors.toList()` | `Stream.toList()` (unmodifiable) | Mutable result not needed |
| `list.get(list.size() - 1)` | `list.getLast()` | JDK 21+ |
| Custom windowing/batching collector | `Stream.gather(Gatherers.windowFixed(n))` | JDK 24+ |
| `HttpURLConnection`, `new File(...)` | `java.net.http.HttpClient`, `Path.of`, `Files.readString`/`writeString` | Always |
| `javax.annotation` / `org.jetbrains` nullability | JSpecify (`@NullMarked` on package + type-use `@Nullable`) | New modules; do not mix annotation families in one module |

Avoid `import module` in production source files because broad module imports hide origin and cause ambiguous-name compile errors; keep them for scripts and compact source files.

## Null safety, errors and concurrency traps

- `Optional` is for return types only (never fields, parameters or collections). Never call `Optional.get()` unchecked; return empty collections instead of `null`.
- JSpecify `@Nullable` is a type-use annotation placed immediately before the affected type: `Map.@Nullable Entry`, `String @Nullable []` (nullable array), `@Nullable String[]` (nullable elements). Enforce at build time with NullAway (inside Error Prone), passing `-XepOpt:NullAway:OnlyNullMarked=true` (or `AnnotatedPackages=...`). On JDK 17/21 javac, JSpecify mode needs `-XDaddTypeAnnotationsToSymbol=true` (built-in on JDK 22+).
- Errors: never swallow `InterruptedException` (call `Thread.currentThread().interrupt()` or rethrow); use try-with-resources (preserves suppressed exceptions); never use `assert` for input checks (off by default).
- Virtual threads: never pool them, never use them for CPU loops (non-preemptive carrier scheduling), bound scarce resources with a `Semaphore` instead of thread pool size, and avoid caching heavy objects in `ThreadLocal`. Remaining pinning cases on JDK 24+ are native/FFM callbacks and class initialization; inspect with JFR event `jdk.VirtualThreadPinned`. Never run blocking work on `parallelStream()` (shares common `ForkJoinPool`).

## Security, performance and tooling traps

- Security: never deserialize untrusted streams with `ObjectInputStream` (if unavoidable, set allowlist ending in `!*` via `-Djdk.serialFilter` plus `maxdepth`/`maxrefs`/`maxarray`). Harden XML parsers against XXE (`FEATURE_SECURE_PROCESSING`, `disallow-doctype-decl`, empty `ACCESS_EXTERNAL_DTD`/`STYLESHEET`/`SCHEMA`, `SUPPORT_DTD=false` on StAX). Use `PreparedStatement`, `ProcessBuilder` with arg list (never `Runtime.exec(String)`), `SecureRandom`, `Path.normalize().startsWith(baseDir)`, and avoid reflective mutation of `final` fields (JEP 500) or `sun.misc.Unsafe` memory ops (use FFM).
- Performance: avoid streams and boxed collections (`List<Integer>`) in hot loops (also never compare boxed `Integer` with `==`); reuse `Pattern`, `DateTimeFormatter`, `ObjectMapper` and `HttpClient`; profile with JFR (`-XX:StartFlightRecording` or `jcmd <pid> JFR.start`) and benchmark with JMH.
- Build and tests: centralize versions in a Maven BOM/`dependencyManagement` or Gradle `gradle/libs.versions.toml`. Gradle 9 requires JDK 17+ and favors configuration cache. JUnit 6 (`6.1.3`) requires Java 17+, unifies Platform/Jupiter/Vintage versions, adds JSpecify annotations and Kotlin `suspend` test support; never introduce JUnit 4 into Jupiter projects.
- Formatters/analyzers: `google-java-format` 2.0.0 changed its layout engine (reformat in a dedicated commit when upgrading). Error Prone 2.54 requires JDK 21+ to run (can still target older `--release`). Run the project's Spotless/Checkstyle/PMD/SpotBugs task (`./gradlew check` or `./mvnw verify`) and fix warnings without suppressing them.
