# Profiling and memory diagnostics

Profile production-like builds (optimizations on, debuggers detached, source maps disabled in hot benchmarks), because debug instrumentation distorts hotspots.

## CPU vs wall-clock split

Compare process CPU time to wall-clock time (`time` on Unix, `Measure-Command` in PowerShell) before profiling so you pick the right profiler mode.

| CPU vs wall time | Dominant cost | First move |
| --- | --- | --- |
| CPU near wall (1 core) | Computation | CPU sampling profiler |
| CPU far below wall | Waiting (I/O, locks, network, sleeps) | Wall-clock profiler (`asprof -e wall`, `py-spy --idle`, `profiling.sampling --mode=wall`), execution trace, or call-duration logs |
| CPU > wall | Parallelism or GC threads | Check GC (`GODEBUG=gctrace=1`, `-Xlog:gc*`, `dotnet-counters`, Node `--trace-gc`) and thread count |

Prefer text or JSON outputs (`pprof -text`, `asprof -o flat=30`, `jfr view`, `dotnet-trace report topN`, `perf report --stdio`, `pyinstrument -r text`, `profiling.sampling --pstats`) over SVG/HTML flame graphs in non-interactive sessions.

For performance regressions, bisect with a wide noise margin around the threshold, then diff profiles across the culprit commit (`go tool pprof -diff_base`, `jfrconv --cpu --diff`).

## Managed heap vs native RSS

Compare runtime-reported heap size to OS RSS. If RSS climbs while managed heap stays flat, heap snapshots miss the leak because memory lives in native libraries, off-heap buffers, thread stacks, or allocator fragmentation.

| Runtime | Managed heap | Native memory view | Forced full GC |
| --- | --- | --- | --- |
| Node.js | `process.memoryUsage().heapUsed` | `rss`, `external`, `arrayBuffers` | `global.gc()` with `--expose-gc` |
| Python | `tracemalloc.get_traced_memory()` | `memray run --native` | `gc.collect()` |
| JVM | `jcmd <pid> GC.heap_info` | `-XX:NativeMemoryTracking=summary` + `VM.native_memory summary`; `asprof --nativemem` | `jcmd <pid> GC.run` |
| .NET | `dotnet-counters` GC heap | Working set in `dotnet-counters`, full dump | `GC.Collect(); GC.WaitForPendingFinalizers();` |
| Go | `runtime/metrics`, `GODEBUG=gctrace=1` | cgo allocations bypass Go pprof | `runtime.GC()` |
| Rust | `dhat-rs` | `heaptrack` + `heaptrack_print` | N/A |

On Linux glibc, multi-threaded allocator arenas can inflate RSS without a leak; test with `MALLOC_ARENA_MAX=2` to distinguish arena fragmentation from unbounded growth.

## Snapshot-delta leak workflow

Warm up caches and JIT before the baseline snapshot, run the suspect operation in a large batch (e.g. 1000 iterations so 1 leaked object per call stands out), force full GC, take a second snapshot, and inspect retainer paths for types scaling linearly with batch size. Lock the fix with a bounded memory or live-count test over the same loop.
