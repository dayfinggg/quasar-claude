# .NET

## Microsoft Testing Platform and dotnet test

xUnit.net v3 4.0.0, MSTest 4.5, and Microsoft Testing Platform (MTP v2) are current. MTP replaces VSTest across .NET 8+, .NET Framework 4.6.2+, MSTest, NUnit, TUnit, and xUnit.net.

On .NET 10+ SDK, set `test.runner` in `global.json` so `dotnet test` uses MTP; otherwise it fails with `"Testing with VSTest target is no longer supported by Microsoft.Testing.Platform on .NET 10 SDK and later"`.

```json
{
  "test": {
    "runner": "Microsoft.Testing.Platform"
  }
}
```

From .NET 11, `DOTNET_TEST_RUNNER=Microsoft.Testing.Platform` overrides `global.json` for the process. On .NET 8 and 9 SDKs, set `<TestingPlatformDotnetTestSupport>true</TestingPlatformDotnetTestSupport>` and pass MTP options after `--`.

MTP CLI options and exit codes: `--list-tests` (`text` or `json`), `--results-directory`, `--timeout`, `--minimum-expected-tests` (exit `9` if fewer ran), `--maximum-failed-tests` (exit `13` on graceful stop). Exit `8` means zero tests matched (or all skipped under strict policy); allow expected empty filters via `--ignore-exit-code 8`.

## xUnit.net v3 4.0 features and traps

- Runs on MTP v2 by default (dropped MTP v1 and official Mono support). Test assemblies are self-running executables (`OutputType=Exe`) with Native AOT support.
- Supports full parallelization across collections, classes, and methods with layer opt-outs (once opted out at a layer, lower layers cannot opt back in).
- Creates a new class instance per test; forward `TestContext.Current.CancellationToken` to async calls (analyzer `xUnit1051` flags omissions).
- Runtime skipping uses `Assert.Skip`, `Assert.SkipUnless`, and `Assert.SkipWhen`; opt-in tests use `Explicit = true` on `[Fact]`/`[Theory]`.
- `TheoryDataRow<...>` (`ITheoryDataRow`) adds per-row skip/timeout/traits; `MemberData` supports async; `MatrixTheoryData` builds cartesian sets; generic attributes require .NET 8+.

## Non-interactive subset commands

On .NET 10+ SDK in MTP mode, `--` before framework flags is optional. Never mix simple filters with `--filter-query` in one run.

| Need | xUnit v3 4.0 under MTP |
| --- | --- |
| Class / method | `dotnet test -- --filter-class App.Tests.CartTests` / `--filter-method App.Tests.CartTests.Rejects_unknown_code` |
| Single theory row (4.0) / trait | `--filter-display-name "..."` / `--filter-trait "Category=Fast"` |
| Query filter / legacy VSTest (4.0) | `--filter-query "/*/App.Tests/CartTests/*[Category!=Slow]"` / `--filter "FullyQualifiedName~CartTests"` |
| Stop on first failure | `--stop-on-fail on` |

For MSTest under MTP, use `--filter` with MSTest's filter syntax.

## Reports, coverage, and ecosystem tools

- xUnit 4.0 renamed report switches to `--report-xunit-junit`, `--report-xunit-trx`, `--report-xunit-xml`, `--report-xunit-ctrf`, and `--report-xunit-html` (writing to `TestResults` unless `--results-directory` is set). Microsoft's TRX reporter uses `--report-trx` with `Microsoft.Testing.Extensions.TrxReport`.
- Coverage under MTP uses `Microsoft.Testing.Extensions.CodeCoverage` (`dotnet test --coverage --coverage-output-format cobertura`; formats `coverage`, `xml`, `cobertura`) or `coverlet.MTP` (`dotnet test --coverlet`). Legacy `coverlet.collector` and `coverlet.msbuild` do not work under MTP.
- Inject `TimeProvider` and pass `FakeTimeProvider` (`Microsoft.Extensions.TimeProvider.Testing`) for time; use `WebApplicationFactory<TProgram>` (`Microsoft.AspNetCore.Mvc.Testing`) for in-process ASP.NET Core tests.
- Property-based testing: `FsCheck.Xunit.v3` 3.6 (`FsCheck.Xunit` is v2-only) or `CsCheck` 5.0.2. Mutation testing: `dotnet stryker`.

## Outdated patterns

| Outdated | Current |
| --- | --- |
| `xunit` + `xunit.runner.visualstudio` (v2) | `xunit.v3` on MTP v2 |
| `--collect:"XPlat Code Coverage"` / `coverlet.collector` | `--coverage` (MTP extension) or `coverlet.MTP` (`--coverlet`) |
| `--report-junit` / `--report-trx` on xUnit 4.0 | `--report-xunit-junit` / `--report-xunit-trx` (4.0+) |
| `<TestingPlatformDotnetTestSupport>` on .NET 10+ SDK | `test.runner` in `global.json` (or `DOTNET_TEST_RUNNER` in .NET 11) |
| `DateTime.Now` / third-party `SkipException` / `FsCheck.Xunit` | injected `TimeProvider` / `Assert.Skip` / `FsCheck.Xunit.v3` |
