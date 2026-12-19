# Go diagnostics

Baseline releases: Go 1.27 and Go 1.26 ([release history](https://go.dev/doc/devel/release)); Delve 1.27. Check `go version` and the `go` line in `go.mod` because traceback labels and runtime behavior depend on the module version.

## Panics, tracebacks, and upgrade traps

- `GOTRACEBACK=all` dumps every goroutine on panic; `GOTRACEBACK=crash` emits a core dump for `dlv core`.
- Go 1.25+ marks recovered-and-repanicked frames `[recovered, repanicked]` without repeating panic text ([Go 1.25 notes](https://go.dev/doc/go1.25)).
- Go 1.25 fixed delayed nil-pointer checks when dereferencing results before checking `err`; buggy code that survived on 1.21 to 1.24 can panic after upgrading. Fix the `err` check rather than downgrading.
- Go 1.27+ prints `runtime/pprof` goroutine labels in traceback headers for `go 1.27`+ modules; disable with `GODEBUG=tracebacklabels=0` if labels contain secrets ([Go 1.27 notes](https://go.dev/doc/go1.27)).

## Non-interactive Delve

Use `dlv trace` or an `--init` script ending in `exit` so Delve does not block on stdin ([dlv](https://github.com/go-delve/delve/blob/master/Documentation/usage/dlv.md)):

```sh
dlv trace ./cmd/server 'pkg/worker\.\(\*Pool\)\.Run' -- --config dev.yaml
dlv test ./pkg/worker --init debug.dlv --allow-non-terminal-interactive -- -test.run TestRun
```

Put `break worker.go:42`, `on 1 print item`, `on 1 stack`, `continue`, and `exit` in `debug.dlv`.

## Testing, races, and synctest

| Task | Command or flag |
| --- | --- |
| Bypass test cache | `go test -count=1 ./...` |
| Catch flakes and order bugs | `-count=100`, `-shuffle=on` (replay `-shuffle=<seed>`), `-cpu 1,2,8` |
| Race detector | `GORACE="halt_on_error=1 history_size=4" go test -race -count=20 ./...` |
| Fuzz and replay corpus | `go test -fuzz=FuzzParse -fuzztime=60s ./pkg/parse`, then `-run=FuzzParse/<hash>` |

The race detector needs cgo and a C compiler, costs roughly 5 to 10x memory and 2 to 20x CPU, and reports only executed races. Raise `history_size` if reports say "failed to restore the stack".

`testing/synctest` (GA since 1.25) runs goroutines in an isolated bubble with a fake clock that advances only when all bubble goroutines block, turning timer flakes deterministic and failing deadlocks immediately. Go 1.27 adds `synctest.Sleep` and `httptest.NewTestServer` with an in-memory fake network for `synctest`.

## Goroutine leaks and pprof

Go 1.27 makes the GC-backed `goroutineleak` profile GA (experimental via `GOEXPERIMENT=goroutineleakprofile` in 1.26) to find goroutines permanently blocked on unreachable channels, mutexes, or condition variables:

```sh
go tool pprof -text http://localhost:6060/debug/pprof/goroutineleak
curl -s "http://localhost:6060/debug/pprof/goroutine?debug=2" > goroutines.txt
go test -run '^$' -bench BenchmarkParse -cpuprofile cpu.out -memprofile mem.out ./pkg/parse
go tool pprof -text -nodecount=30 cpu.out
go tool pprof -list 'parse\.Tokenize' cpu.out
go tool pprof -text -diff_base before.out after.out
```

Use `-text` and `-list` non-interactively (`-http` defaults to flame graphs since 1.26). `-sample_index=alloc_space` reveals GC churn; `inuse_space` reveals leaks. `/debug/pprof/mutex` and `/block` stay empty until `runtime.SetMutexProfileFraction` or `runtime.SetBlockProfileRate` is called.

## Traces, GODEBUG, and toolchain bisect

Use `go test -trace trace.out` when CPU is idle during slowdowns. For rare production slowness, `runtime/trace.FlightRecorder` (1.25+) keeps a rolling trace in memory and flushes via `WriteTo` on trigger (set `MinAge` to roughly twice the event duration).

| `GODEBUG` switch | Effect |
| --- | --- |
| `gctrace=1` | Per-GC heap and pause lines |
| `schedtrace=1000,scheddetail=1` | Scheduler state every second |
| `inittrace=1` | Package `init` durations and allocations |
| `checkfinalizers=1` | Flags finalizer and cleanup defects (1.25+) |
| `containermaxprocs=0` | Reverts 1.25+ Linux cgroup-aware `GOMAXPROCS` (also `updatemaxprocs=0`) |

Use `golang.org/x/tools/cmd/bisect` (e.g. `bisect -compile=loopvar go test ./...`) to pinpoint compiler or `GODEBUG` regressions to a single site.
