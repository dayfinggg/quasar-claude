# Kotlin

Baseline targets: Kotlin 2.5.0, kotlinx.coroutines 1.11.0, KSP 2.3.16, ktlint 2.0.0, detekt 1.x (2.0 alpha), AGP 9.x.

## Target detection and compiler floor

Check `gradle/libs.versions.toml`, `build.gradle.kts`/`settings.gradle.kts`, `kotlin { jvmToolchain(N) }`, `compilerOptions { languageVersion, apiVersion }`, `gradle.properties` (`android.builtInKotlin`), `.editorconfig` and `detekt.yml`. Respect existing Groovy `build.gradle` files unless asked to migrate.

- Kotlin 2.5 requires JDK 17+ to run the compiler and Gradle daemon (`jvmToolchain` does not change the Gradle daemon JDK; JDK 8 runtime is a compile error).
- In Kotlin 2.5, `-language-version` 2.0 and 2.1 are rejected, loading different Kotlin Gradle plugin versions across subprojects fails the build (declare once in root with `apply false`), and targets `macosX64`, `tvosX64`, `watchosX64` and `watchosArm32` are compile errors.
- Compatibility matrix: Kotlin Gradle plugin 2.5.0 supports Gradle 8.14-9.8.1 and AGP 8.8.2+.

| Feature | Status | Notes |
| --- | --- | --- |
| Guard conditions in `when` (`is X if cond ->`), non-local `break`/`continue` in inline lambdas, multi-dollar strings | Stable 2.2 | |
| Nested type aliases, data-flow exhaustiveness in `when`, `kotlin.time.Clock`/`Instant` | Stable 2.3 | Inject `Clock` for deterministic tests |
| Explicit backing fields (`field =`), context parameters (`context(x: T)`), `kotlin.uuid.Uuid` | Stable 2.4 | Context parameters replace revoked context receivers; `Uuid` V4/V7 generators remain experimental |
| Name-based destructuring `(val name, val age) = user`, unused return value checker (`@MustUseReturnValues`, silence with `val _ = call()`), `@IntroducedAt`, Kotlin/Wasm | Stable 2.5 | Plain `val (a, b)` still destructures positionally |
| Collection literals, companion blocks/extensions, full value classes, context-sensitive resolution, `.kar` publishing | Experimental | Do not use in production |
| Rich errors (union error types, KEEP-0441) | Design only | Not implemented; do not assume available |

## Outdated patterns and replacements

| Old | Modern | Applies when |
| --- | --- | --- |
| `kapt` | KSP 2.3.x (`ksp.classloader.cache.processors` default on in 2.3.16) | Processor supports KSP (Room, Dagger, Hilt, Moshi); on AGP 9 `kapt` is incompatible with built-in Kotlin (use KSP or `com.android.legacy-kapt` stopgap) |
| `org.jetbrains.kotlin.android` plugin | AGP 9 built-in Kotlin (remove plugin) | AGP 9+; keep Compose (`org.jetbrains.kotlin.plugin.compose`), serialization and KSP plugins |
| `kotlinOptions {}` | `compilerOptions {}` with typed `JvmTarget` | Error since Kotlin 2.2 |
| `androidTarget` in KMP libraries | `com.android.kotlin.multiplatform.library` + `android` block | `androidTarget` deprecated in 2.5; AGP 9 rejects pairing KMP with `com.android.library`/`application` |
| Private `_state` + public `state` pair | Explicit backing field (`val count: StateFlow<Int> field = MutableStateFlow(0)`) | Kotlin 2.4+ |
| `LiveData` / synthetic views | `StateFlow` / View Binding or Compose | New code (`kotlin-android-extensions` removed in 2.2) |
| `toLowerCase()`, `toUpperCase()` | `lowercase()`, `uppercase()` | Error since Kotlin 2.1 |
| `for (i in 0 until n)` | `for (i in 0..<n)` | Always |
| Inline version strings | `gradle/libs.versions.toml` | When catalog exists |

## Types, null safety and error traps

- Model domain failures and closed states with `sealed interface` + `data object`/`data class`; omit `else` in `when` so new cases fail compilation. Exception: a `when` over an `expect` sealed class in KMP common code still needs `else`.
- Do not expose a `data class` in a public library binary API because adding properties breaks `copy` and constructor binary compatibility. Enable explicit API mode for published libraries.
- `@JvmInline value class` boxes whenever used as a generic type argument (`List<UserId>`), interface or nullable; validate invariants with `require` in `init`.
- Avoid `runCatching` around suspending code (or explicitly rethrow `CancellationException`), because `runCatching` catches `Throwable` and swallows coroutine cancellation. Prefer sealed result types over `kotlin.Result<T>` for typed domain errors.
- Always declare explicit Kotlin types for Java platform types on public APIs, and write `if (flag == true)` for nullable booleans.

## Coroutines, Flow and Android traps

- Never use `GlobalScope` (no `Job`, cannot cancel); inject a `CoroutineScope` or use `viewModelScope`/`lifecycleScope`. Never pass a fresh `Job()` to `launch` (breaks parent cancellation).
- Make suspend functions main-safe with `withContext(injectedDispatcher)` so tests can swap dispatchers. Use `coroutineScope` for fail-fast fan-out and `supervisorScope` when sibling failures are independent.
- Cancellation is cooperative: call `ensureActive()` or `yield()` in non-suspending loops, never swallow `CancellationException`, run suspending `finally` cleanup via `withContext(NonCancellable)` (never pass `NonCancellable` to `launch`), and never call `runBlocking` inside suspending code (starves dispatchers).
- `Dispatchers.IO` defaults to 64 threads; bound parallel blocking work with `limitedParallelism(n)` or a `Semaphore` (`limitedParallelism` is not a mutex).
- Flow: use `stateFlow.update { ... }` for atomic read-modify-write (assigning `value = value + 1` races); switch upstream context with `flowOn` (never `withContext` around `emit` inside `flow { }`, use `channelFlow`/`callbackFlow`); prefer `SharingStarted.WhileSubscribed(stopTimeoutMillis)` with `stateIn`.
- Android UI: collect `StateFlow` in Compose via `collectAsStateWithLifecycle()` and in Views via `repeatOnLifecycle(Lifecycle.State.STARTED)`, never bare `launch`/`launchIn`. Pass state down and event lambdas up rather than passing a `ViewModel` into child composables.
- Tests: use `runTest` for virtual time and `Dispatchers.setMain` when testing `Dispatchers.Main`.

## Tooling, performance and security traps

- `ktlint` 2.0.0 moved from Pinterest to `io.github.ktlint.core` (Maven coordinates and packages changed for custom integrations/plugins); default style is `ktlint_official` (`ktlint_code_style` in `.editorconfig`). For `detekt`, keep the stable 1.x line unless the project already opts into `2.0.0-alpha.x`.
- `asSequence()` avoids intermediate collections on large chained pipelines, but adds overhead on small collections or simple ops. `by lazy` synchronizes by default; use `LazyThreadSafetyMode.NONE` only for single-thread access.
- Security: `kotlin.uuid.Uuid.random()` is not suitable for cryptographic tokens or keys (predictable v4 bits, <=122 bits entropy, and WasmWasi PRNG is not guaranteed cryptographically secure).
- KSP versions decoupled from Kotlin since 2.3.0 (KSP1 deprecated; use KSP2); verify KSP release notes for Kotlin 2.5 compatibility before upgrading.
