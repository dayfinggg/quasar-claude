# Swift

Baseline targets: Swift 6.4 (Xcode 27.2), Swift 6.3, Swift 6.2.

## Target detection and concurrency settings

Check `Package.swift` (`// swift-tools-version: N.N`, `swiftLanguageModes`, `platforms`, `swiftSettings` such as `.defaultIsolation(MainActor.self)`, `.enableUpcomingFeature(...)`, `.strictMemorySafety()`), Xcode build settings (`SWIFT_VERSION`, `SWIFT_STRICT_CONCURRENCY`, `SWIFT_DEFAULT_ACTOR_ISOLATION`, `SWIFT_APPROACHABLE_CONCURRENCY`), `.swift-format`, `.swiftlint.yml` and `Package.resolved`. Run `swift --version` to verify the active toolchain.

- `swift-tools-version: 6.0+` enables Swift 6 language mode (data-race checks are errors) for all targets unless overridden per target; in Xcode, Swift 6 mode is opt-in.
- Two settings radically change where unannotated code runs; always check both before reasoning about isolation:
  1. Default actor isolation (`.defaultIsolation(MainActor.self)` / `-default-isolation MainActor`, Swift 6.2+): makes all unannotated declarations `@MainActor` (good for app targets/scripts, bad for libraries/networking/servers).
  2. `NonisolatedNonsendingByDefault` (SE-0461, part of Xcode's `Approachable Concurrency` bundle): makes nonisolated `async` functions stay on the caller's actor instead of hopping to the global executor.
- When migrating Swift 5 targets: raise strict concurrency checking to complete, fix warnings, then switch to Swift 6 one target at a time. Avoid `@unchecked Sendable` or `nonisolated(unsafe)` unless backed by a lock or write-once invariant.

| Version | Notable additions |
| --- | --- |
| 6.0 | Swift 6 mode, typed throws (SE-0413), noncopyable generics, Swift Testing, `Mutex` (`Synchronization`, iOS 18 / macOS 15+) |
| 6.2 | Default `MainActor` isolation (SE-0466), `nonisolated(nonsending)` and `@concurrent` (SE-0461), `InlineArray` (`[4 of Float]`), `Span`/`RawSpan`, `.strictMemorySafety()`, `Observations` (SE-0475, iOS 26+), `Task.immediate`, `isolated deinit`, exit tests in Swift Testing |
| 6.3 | `@c`, module selectors (`ModuleA::name`), `@specialize`, `@export(implementation)`, `weak let` (SE-0481, `Sendable` weak refs), `try Test.cancel()`, official Android SDK |
| 6.4 | `defer` with `await` (SE-0493), `withTaskCancellationShield` (SE-0504), `some Protocol?` shorthand (SE-0521), `@diagnose` scoped warning control (SE-0522), `anyAppleOS` availability (`>= 26.0`), `Iterable`, `UniqueBox` / `UniqueArray`, Subprocess 1.0, Swift Build default in SwiftPM, `XCTAssert`/`#expect` interop (ST-0021), `swift test` repetition (ST-0024) |

## Outdated patterns and replacements

Apply to touched code or Swift 6 errors; do not rewrite unrelated working code.

| Old | Modern | Applies when |
| --- | --- | --- |
| Completion handlers / Combine one-shot | `async`/`throws` functions (`withCheckedThrowingContinuation` to wrap legacy callbacks once) | Always for new code |
| `DispatchQueue.main.async` | `@MainActor` isolation (`await MainActor.run` only as fallback) | Swift concurrency |
| Serial `DispatchQueue` guarding state | `actor` (async) or `Mutex` from `Synchronization` (sync, iOS 18 / macOS 15+) | Always |
| `DispatchGroup` / `OperationQueue` fan-out | `async let`, `withTaskGroup`, `withThrowingTaskGroup`, `withDiscardingTaskGroup` | Always |
| `ObservableObject`, `@Published`, `@StateObject`, `@ObservedObject`, `@EnvironmentObject` | `@Observable` class + `@State`, `@Bindable`, `@Environment(Type.self)` | iOS 17 / macOS 14+ |
| Core Data in simple new SwiftUI apps | SwiftData (`@Model`, `@Query`, `ModelContainer`) | iOS 17+, simple schema (keep Core Data for complex migrations/shared stores) |
| XCTest | Swift Testing (`@Test`, `@Suite`, `#expect`, `#require`) | New unit tests (keep XCTest for UI/perf tests) |
| `any Protocol` everywhere | `some Protocol` or generics (`some Protocol?` in 6.4) | Single concrete type; keep `any` only for heterogeneous collections |
| `@available(iOS 26, macOS 26, tvOS 26, watchOS 26, visionOS 26, *)` | `@available(anyAppleOS 26, *)` / `if #available(anyAppleOS 26, *)` | Swift 6.4+ and OS version >= 26.0 |
| `NSRegularExpression` | Swift `Regex` | iOS 16 / macOS 13+ |
| CocoaPods | Swift Package Manager | CocoaPods Trunk became permanently read-only on 2 Dec 2026 |

## Concurrency, types and error traps

- Concurrency hierarchy: plain sync code -> structured concurrency -> actors -> unstructured `Task { }` (only at sync boundaries; prefer SwiftUI `.task`). Mark blocking/heavy `async` functions `@concurrent` (args/results must be `Sendable`) so they leave the caller's actor.
- Actors are re-entrant across every `await`: re-verify invariants after suspension. Bound `withTaskGroup` width manually on large inputs by adding a child only after one completes.
- Combine `defer { await ... }` (6.4) with `withTaskCancellationShield` (6.4) for cleanup that must finish under cancellation; never swallow `CancellationError`.
- Typed throws (`throws(MyError)`): use only for internal module errors, generic rethrowing helpers (`map`) and Embedded Swift. Keep untyped `throws` on public APIs so adding failure sources does not break callers. Never return `Result` from an `async` function.
- Copy-on-write and performance: mutating a collection while another reference exists triggers a full copy; avoid existential `any P` boxing in hot paths; use `InlineArray` for small fixed stack buffers, `Span`/`RawSpan` over `UnsafeBufferPointer`, and `~Copyable` (`UniqueBox`/`UniqueArray`) for unique resources rather than ordinary models. Measure with Instruments.

## Testing (Swift Testing), tooling and security

- Swift Testing: use `@Suite struct` (fresh instance per test; `init` replaces `setUp`), `#expect` (continues), `#require` (throws and unwraps optionals), `@Test(arguments:)` for parameterized tests, `confirmation()` instead of expectations, `withKnownIssue` for known failures, and `#expect(processExitsWith:)` for fatal preconditions (6.2+).
- Crucial XCTest difference: Swift Testing runs tests in parallel and off the main actor by default; add `@MainActor` when touching UI state and `.serialized` only when state cannot be isolated. For float tolerances use `isApproximatelyEqual()` from `swift-numerics` (no `accuracy:` overload). Swift 6.4 allows mixing `XCTAssert` and `#expect` during incremental migration (ST-0021).
- Formatting and linting: `swift-format` ships in the Swift 6+ toolchain (`swift format lint --strict <files>`, `swift format --in-place <files>`, reads `.swift-format`); respect `.swiftlint.yml` when present (`swiftlint`, avoid `swiftlint:disable`). Follow Swift API Design Guidelines (mutating `sort()` vs non-mutating `sorted()`, imperative verbs for side effects, nouns/participles for pure reads).
- Security: store tokens/keys in Keychain (`SecItemAdd`, `kSecAttrAccessibleWhenUnlockedThisDeviceOnly`, off the main actor because it blocks), never `UserDefaults`, `Info.plist` or binaries. Keep App Transport Security strict (use per-domain `NSExceptionDomains` only if unavoidable). `os.Logger` redacts interpolated strings by default; add `privacy: .public` only for non-sensitive values. Build URLs with `URLComponents`.
- Dependencies: commit `Package.resolved` (in `xcshareddata/swiftpm` for Xcode projects), prefer version requirements (`from:`), inspect traits with `swift package show-traits` (6.3+), and use SwiftPM commands (`swift build`, `swift test`, which default to Swift Build in 6.4). Do not convert `.xcodeproj` to Xcode 27.2's optional `.xcproj` JSON format unless asked.
