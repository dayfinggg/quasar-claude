# Concurrency, hangs, and flaky failures

## Quantifying and amplifying flakes

Measure failure rate before and after a fix with [../scripts/repeat.py](../scripts/repeat.py) (`python <skill-dir>/scripts/repeat.py --runs 50 --timeout 60 --log <scratch>/fail.log -- <command>`; a single argument after `--` runs via the shell, so quote pipelines as one string) or native repeat flags (`go test -count=100`, Vitest `--repeats`, Playwright `--repeat-each`). With failure probability `p`, `n` clean runs still happen by luck with probability `(1 - p)^n` (a 5 percent flake passes 60 runs ~5 percent of the time); run at least 3x the pre-fix failure interval after fixing.

Amplify rare flakes before diagnosing by fixing a shuffle seed, constraining cores (`taskset -c 0`, Go `-cpu 1` or `GOMAXPROCS=1`), adding parallel load, or temporarily widening a suspected race window with a short `sleep` or `yield` (remove once confirmed).

## Non-interactive all-stack snapshots

Take two snapshots seconds apart; threads stuck at the same frame across both indicate deadlock or blocked waits, while sustained 100 percent CPU points to a live loop.

| Runtime | Command |
| --- | --- |
| Go | `curl -s localhost:6060/debug/pprof/goroutine?debug=2`, or `SIGQUIT` with `GOTRACEBACK=all` |
| JVM | `jcmd <pid> Thread.print -l` (reports deadlocks); `jcmd <pid> Thread.dump_to_file -format=json out.json` (includes virtual threads) |
| .NET | `dotnet-stack report -p <pid>`; or `dotnet-dump analyze <dmp> -c "parallelstacks" -c "syncblk" -c "dumpasync" -c "exit"` |
| Python | `python -m profiling.sampling dump -a <pid>` (3.15+); `python -m asyncio pstree <pid>` (3.14+); `py-spy dump --pid <pid>` |
| Node.js | `--report-on-signal` (`SIGUSR2`, non-Windows) for open handles; `--cpu-prof` for busy loops |
| Native | `gdb -p <pid> -batch -ex "thread apply all bt"` |

External attach inside containers requires `--cap-add SYS_PTRACE` (or permissive `ptrace_scope`); otherwise trigger snapshots from inside the process.

## Race detectors and async interleaving

Detectors report only races executed during the run, so drive concurrent paths under realistic parallelism.

| Platform | Tool |
| --- | --- |
| Go | `go test -race`; `testing/synctest` (1.25+) for deterministic fake-clock bubbles |
| Rust | Miri (`-Zmiri-many-seeds`); nightly `-Zsanitizer=thread` for FFI; `loom` for exhaustive interleavings |
| C / C++ | `-fsanitize=thread` |
| Python | Compare `-X gil=0` vs `-X gil=1` on free-threaded builds (3.14+) |
| JVM | JFR `jdk.JavaMonitorEnter` and `jcmd` lock dumps |

In single-threaded event loops (JS, Python `asyncio`), logical races occur across `await` boundaries (read, `await`, write on stale state). Enable Node `--unhandled-rejections=strict` or Python `-X dev` so unawaited tasks fail immediately rather than leaking into later tests.

## Record and replay with rr

On Linux with exposed hardware PMU counters, `rr record --chaos` perturbs scheduling to surface rare races and records a deterministic trace for reverse debugging in `gdb`. Many VMs and CI containers block PMU counters, and `rr` serializes threads onto one core.
