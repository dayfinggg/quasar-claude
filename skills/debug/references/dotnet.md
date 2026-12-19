# .NET diagnostics

Baseline releases: .NET 10 LTS and .NET 11 STS; .NET 8 and 9 left support in November 2026 ([support policy](https://dotnet.microsoft.com/en-us/platform/support/policy/dotnet-core)). Check `dotnet --info` and `global.json` first because pinned SDKs govern CLI syntax.

## Tools and dnx

Install tools globally one package per call (`dotnet tool install --global <tool>` for `dotnet-dump`, `dotnet-trace`, `dotnet-counters`, `dotnet-gcdump`, `dotnet-stack`). `dnx` (`dotnet tool exec`) prompts for download confirmation on SDK 10; `-y` / `--yes` arrived in .NET 11 ([dotnet tool exec](https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-tool-exec)). List PIDs via `dotnet-trace ps`.

## Exceptions, Runtime Async, and crash dumps

Log `ex.ToString()` rather than `ex.Message` so `InnerException`, `AggregateException`, and `TargetInvocationException` chains are preserved. .NET 11 enables Runtime-native async (`runtime-async=on`) by default for `net11.0` (cleaner async stack traces) and adds in-process crash report logging on Linux, macOS, and mobile ([.NET 11 overview](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-11/overview)).

Capture crash dumps via env vars ([crash dumps](https://learn.microsoft.com/en-us/dotnet/core/diagnostics/collect-dumps-crash)):

```sh
DOTNET_DbgEnableMiniDump=1
DOTNET_DbgMiniDumpType=4
DOTNET_DbgMiniDumpName=./dumps/%e.%p.dmp
DOTNET_EnableCrashReport=1
```

Type `4` is full, type `2` (default) captures the managed heap. `DOTNET_EnableCrashReport=1` writes a JSON crash report on Linux and macOS, but is ignored on Windows.

## Hangs, deadlocks, and memory via SOS

```sh
dotnet-stack report -p <pid>
dotnet-dump collect -p <pid> -o hang.dmp
dotnet-dump analyze hang.dmp -c "clrthreads" -c "parallelstacks" -c "syncblk" -c "dumpasync" -c "threadpool" -c "exit"
```

Pass each SOS command via `-c` and terminate with `-c "exit"` ([dotnet-dump](https://learn.microsoft.com/en-us/dotnet/core/diagnostics/dotnet-dump)). `parallelstacks` merges identical stacks; `syncblk` shows contended lock owners; `dumpasync` exposes deadlocked `await` state machines; `threadpool` separates thread-pool starvation from sync-over-async deadlocks (`.Result`/`.Wait()`).

For memory leaks, compare `dotnet-gcdump report` across before/after `dotnet-gcdump collect` snapshots, then find retainer chains in a full dump using `-c "dumpheap -stat" -c "dumpheap -type <Type>" -c "gcroot <addr>" -c "exit"`.

## CPU traces and counters

```sh
dotnet-trace collect -p <pid> --duration 00:00:30 -o app.nettrace
dotnet-trace collect --format Speedscope -- dotnet exec bin/Release/net10.0/App.dll
dotnet-trace report app.nettrace topN -n 30
dotnet-counters collect -p <pid> --counters System.Runtime --format json -o counters --refresh-interval 1
```

Trace `dotnet exec <App.dll>` rather than `dotnet run`, because `dotnet-trace` attaches to the first .NET process that connects (the build host under `dotnet run`) ([dotnet-trace](https://learn.microsoft.com/en-us/dotnet/core/diagnostics/dotnet-trace)). Use `dotnet-counters collect` instead of interactive `monitor`. On Linux x64/Arm64 (glibc 2.27+), `dotnet-trace collect-linux` adds native frames with `CAP_PERFMON`/`CAP_SYS_ADMIN` (probe mode needs no root).

## Test runners (VSTest vs MTP)

Check whether the project uses VSTest or Microsoft.Testing.Platform (MTP) before passing flags ([VSTest](https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-test-vstest), [MTP](https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-test-mtp), [MTP diagnostics](https://learn.microsoft.com/en-us/dotnet/core/testing/microsoft-testing-platform-extensions-diagnostics)).

| Task | VSTest | MTP |
| --- | --- | --- |
| Single test | `--filter "FullyQualifiedName~Service.Empty"` | Framework filter after `--` |
| Crash dump / report | `--blame-crash` | `--crashdump`, `--crash-sequence`, `--crash-report-if-supported` (MTP 2.3+, CrashDump ext) |
| Hang dump | `--blame-hang --blame-hang-timeout 5min` | `--hangdump --hangdump-timeout 5m --hangdump-type-if-supported Mini` (HangDump ext) |
| List tests | `-t` | `--list-tests json` |

.NET 11 adds `DOTNET_TEST_RUNNER`, `--no-dependencies`, and strict validation rejecting `--list-tests` or `--help` injected via `TestingPlatformCommandLineArguments`.

## Batch debugger and package conflicts

Run `netcoredbg` non-interactively with a script ending in `quit` ([netcoredbg](https://github.com/Samsung/netcoredbg)):

```sh
netcoredbg --interpreter=cli --command=cmds.txt -- dotnet bin/Debug/net10.0/App.dll
```

Diagnose `FileLoadException` or `MissingMethodException` conflicts with `dotnet nuget why App.csproj <Package>` and `dotnet package list --include-transitive --format json` (.NET 10+ spelling; older SDKs use `dotnet list package`).
