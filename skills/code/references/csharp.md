# C# and .NET

Baseline targets: C# 15 / .NET 11.0.1 (STS) and C# 14 / .NET 10.0.16 (LTS).

## Target detection and support status

Read `*.csproj`, `Directory.Build.props`, `Directory.Build.targets`, `Directory.Packages.props`, `global.json`, `nuget.config` and `.editorconfig`. MSBuild imports only the nearest `Directory.Packages.props`, so nested ones must import their parent manually. Check SDKs with `dotnet --list-sdks` without editing `global.json`.

| .NET | C# | Type | Support ends |
| --- | --- | --- | --- |
| 8 / 9 | 12 / 13 | LTS / STS | 10 Nov 2026 (EOL) |
| 10 | 14 | LTS | 14 Nov 2028 (new app default) |
| 11 | 15 | STS | 14 Nov 2028 (when C# 15 / .NET 11 is needed) |

- Language version follows `TargetFramework` (`net10.0` -> C# 14, `net11.0` -> C# 15); never set `LangVersion` to `latest` or above the target framework.
- From .NET 10 SDK: `dotnet new sln` defaults to `.slnx` (`dotnet sln migrate` converts `.sln`), noun-first CLI forms (`dotnet package add X`, `dotnet reference add`) are preferred, and `dotnet test` uses `Microsoft.Testing.Platform` when `global.json` sets `"test": { "runner": "Microsoft.Testing.Platform" }`.
- In `Directory.Build.props`, enable `<Nullable>enable</Nullable>`, `<ImplicitUsings>enable</ImplicitUsings>`, `<AnalysisLevel>latest-Recommended</AnalysisLevel>`, and `<EnforceCodeStyleInBuild>true</EnforceCodeStyleInBuild>` (required for IDE style rules in CLI builds). Do not enable `TreatWarningsAsErrors` on existing projects that already have warnings.

## Outdated patterns and replacements

| Old | Modern | Notes |
| --- | --- | --- |
| `new List<int> { 1, 2 }`, `Array.Empty<T>()` | Collection expressions `[1, 2]`, `[]`, `[..a, ..b]` (C# 12); `[with(capacity: 64), ..xs]` (C# 15) | Target type must be known (not `var`) |
| Manual backing field for accessor logic | `field` keyword (C# 14) | Use `@field` if a member named `field` exists |
| `if (x != null) x.P = v;` | `x?.P = v;` (C# 14) | Skips evaluating `v` when `x` is null |
| Static helper class wanting extension properties/operators | `extension(T x) { public bool IsEmpty => ... }` (C# 14; indexers C# 15) | Coexists with normal extension methods |
| Boilerplate DI constructor copying params | Primary constructor (C# 12) | Use `record` if public readonly properties are wanted; use normal constructor for entry validation |
| `lock (_obj)` on `object` | `private readonly Lock _gate = new();` + `lock (_gate)` (.NET 9 / C# 13) | Expression must be statically typed as `System.Threading.Lock`; never `await` inside |
| `params T[]` | `params ReadOnlySpan<T>` (C# 13) | Avoids array allocation |
| Nested loop flags / `goto` | Labeled `break outer;` / `continue outer;` (C# 15) | Requires `net11.0` |
| `new Regex(..., RegexOptions.Compiled)` | `[GeneratedRegex("...")] private static partial Regex Pattern { get; }` | Compile-time regex (partial property C# 13+); skip for `NonBacktracking` |
| `DateTime.UtcNow` directly | Injected `TimeProvider` (.NET 8+) + `FakeTimeProvider` in tests | Deterministic time testing |
| `if (x is null) throw new ArgumentNullException(...)` | `ArgumentNullException.ThrowIfNull(x)`, `ArgumentException.ThrowIfNullOrEmpty` | Concise and captures param name |
| `throw ex;` | `throw;` | `throw ex;` destroys stack trace (CA2200) |

## C# 15 and .NET 11 highlights (`net11.0`)

- `closed` hierarchies (`public closed record class GateState;`): derivation restricted to the same assembly, implicitly abstract, exhaustive `switch` without `_`; mark intermediate types `closed` too.
- `union` types (`public union Pet(Cat, Dog, Bird);`): implicit conversion per case and exhaustive `switch` for unrelated types (such as result/error). Unions are structs that box value-type cases and `default` holds `null`, so handle a `null` arm explicitly instead of `_`. Requires `net11.0` runtime (`UnionAttribute`/`IUnion`).
- Runtime Async is on by default for `net11.0` (cleaner stack traces, lower overhead, no preview flag); .NET 11 also adds `ZstandardStream` in `System.IO.Compression`, `Enumerable.FullJoin`, and `[ShortCircuit]` on MVC controllers/actions. Memory safety rules remain preview (`LangVersion` preview); avoid in production.

## File-based apps (.NET 10+ scripts)

Run single-file scripts with `dotnet run app.cs -- args` (no `.csproj`). Directives: `#:package Name@version`, `#:property Key=Value`, `#:sdk Microsoft.NET.Sdk.Web`, `#:project path`, plus `#:include`/`#:ref` (.NET 11 / SDK 10.0.300+). Native AOT is on by default (opt out via `#:property PublishAot=false`). Keep scripts outside project trees so parent `Directory.Build.props` does not apply. Convert with `dotnet project convert app.cs`, clear stale builds with `dotnet clean file-based-apps`, and format with `dotnet format` (.NET 11 SDK).

## Nullable, async, DI and Web API traps

- Nullable holes: `default(MyStruct)` with reference fields and `new string[n]` hold nulls without warnings; prefer `required` members and nullable attributes (`[NotNullWhen(true)]`, `[MemberNotNull]`) over `!`.
- Async: never `async void` (except event handlers) or `.Result`/`.Wait()`. Pass `CancellationToken` end to end (binds to `HttpContext.RequestAborted` in minimal APIs; add `[EnumeratorCancellation]` on `IAsyncEnumerable<T>`). Use `ConfigureAwait(false)` in general libraries, not app code. Use `ValueTask<T>` only for profiled sync-heavy paths and await once. Materialize LINQ task projections (`.ToArray()`) before `Task.WhenAll`.
- DI and HTTP: enable scope validation to catch captive scoped services; never call `BuildServiceProvider()` during registration. Use `IHttpClientFactory` or a long-lived `HttpClient` with `SocketsHttpHandler.PooledConnectionLifetime` (never inject typed clients into singletons). Validate options at startup via `AddOptions<T>().Bind(...).ValidateDataAnnotations().ValidateOnStart()` (ASP.NET Core 11 adds `IAsyncValidateOptions<T>`).
- Web APIs: Minimal APIs with `MapGroup` are default for new services (keep controllers where used). Enable `builder.Services.AddValidation()` (ASP.NET Core 10+) and `AddProblemDetails()` + `UseExceptionHandler()` + `IExceptionHandler` (from ASP.NET Core 10, handled exceptions are not error-logged by default; API cookie auth returns 401/403 instead of redirects). OpenAPI defaults to 3.1 (.NET 10) and 3.2 (.NET 11).

## Performance, security and NuGet traps

- Performance: measure with BenchmarkDotNet (`Release` + `MemoryDiagnoser`). Prefer source generators over reflection for Native AOT/trimming (`[GeneratedRegex]`, `JsonSerializerContext`/`[JsonSerializable]`, `[LoggerMessage]`, `[OptionsValidator]`); set `JsonSerializerIsReflectionEnabledByDefault=false` to catch reflection early. Use `FrozenDictionary`/`FrozenSet`, `CompositeFormat`, and never `stackalloc` in loops (CA2014).
- Security: `BinaryFormatter` throws in-box from .NET 9; use `System.Text.Json`. In EF Core, `FromSql`/`FromSqlInterpolated` parameterize whereas `FromSqlRaw` is injectable. Use `RandomNumberGenerator`, `CryptographicOperations.FixedTimeEquals`, and `dotnet user-secrets` in dev.
- Dependencies: use Central Package Management (`Directory.Packages.props` with `ManagePackageVersionsCentrally=true` and package source mapping for multiple feeds). On `net10.0+`, NuGet Audit checks transitive packages (`NU1901`-`NU1904`); add `NU1901-NU1904` to `WarningsNotAsErrors` locally when `TreatWarningsAsErrors` is on and enforce in CI restore (`dotnet package update --vulnerable`, `dotnet nuget why`). Commit `packages.lock.json` for apps (`RestorePackagesWithLockFile=true`), run `dotnet restore --locked-mode` in CI, and run `dotnet format --include` on changed files only.
