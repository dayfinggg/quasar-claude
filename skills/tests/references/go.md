# Go

## Subset commands and caching traps

Go 1.27 (1.27.5) is current and Go 1.26 (1.26.12) is supported. Check `go.mod` before using version-gated helpers.

| Need | Command |
| --- | --- |
| Package / exact test / subtest | `go test ./internal/cart` / `-run '^TestApplyDiscount$'` / `-run '^TestApplyDiscount$/^unknown_code$'` |
| Skip / fail fast / race | `-skip 'Slow'` / `-failfast` / `-race` |
| Repeat / bypass cache / list | `-count=200` / `-count=1` / `-list '.*'` |
| Random order and replay | `-shuffle=on`, replay printed seed with `-shuffle=<seed>` |

`-run` splits on unbracketed `/` (one regex per subtest level) and is unanchored, so anchor with `^` and `$` to avoid matching prefix siblings. Subtest names convert spaces to underscores.

`go test` with package arguments caches successful results (`(cached)`) only when every flag is in the cacheable set (`-benchtime`, `-coverprofile`, `-cpu`, `-failfast`, `-fullpath`, `-list`, `-outputdir`, `-parallel`, `-run`, `-short`, `-skip`, `-timeout`, `-v`). Pass `-count=1` to bypass cache when untracked fixtures change, or run `go clean -testcache`.

## Version-gated testing helpers

| Helper | Since | Use and constraint |
| --- | --- | --- |
| `t.Cleanup(fn)` / `t.TempDir()` | 1.14 / 1.15 | Auto-teardown after test and subtests / auto-removed temp dir |
| `t.Setenv(k, v)` / `t.Chdir(dir)` | 1.17 / 1.24 | Restores env var or cwd after test; both panic in parallel tests |
| `t.Context()` | 1.24 | Canceled when test ends, before `t.Cleanup` runs |
| `b.Loop()` | 1.24 | Benchmark loop; 1.26 fixed loop-body inlining so allocations match real calls |
| `testing/synctest` | 1.25 | Isolated bubble with fake clock for concurrent tests |
| `t.Attr(k, v)` / `t.Output()` | 1.25 | Structured attribute in `-json` / `io.Writer` to test log |
| `t.ArtifactDir()` / `cryptotest.SetGlobalRandom` | 1.26 | Persists files with `go test -artifacts` / deterministic crypto randomness |
| `synctest.Sleep(d)` / `httptest.NewTestServer` | 1.27 | `time.Sleep` + `synctest.Wait` / in-memory HTTP server built for `synctest` |

Store fixtures in `testdata/` (ignored by the `go` tool). Map-based table tests randomize case order and need no `tc := tc` copy since Go 1.22.

## Deterministic concurrency with synctest

Inside `synctest.Test`, the fake clock starts at `2000-01-01 00:00:00 UTC` and advances only when every goroutine in the bubble is durably blocked.

```go
func TestReminderFiresAfterOneDay(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		fired := make(chan struct{})
		ScheduleReminder(t.Context(), 24*time.Hour, func() { close(fired) })
		synctest.Sleep(24*time.Hour - time.Nanosecond)
		select {
		case <-fired:
			t.Fatal("reminder fired early")
		default:
		}
		synctest.Sleep(time.Nanosecond)
		select {
		case <-fired:
		default:
			t.Fatal("reminder did not fire after one day")
		}
	})
}
```

Durably blocking operations: bubble-created channel send/receive/select, `time.Sleep`, `sync.Cond.Wait`, and `sync.WaitGroup.Wait` (with `Add` in the bubble). Mutex locks, real sockets, and syscalls do not durably block, so use `net.Pipe` or Go 1.27 `httptest.NewTestServer`. Cross-bubble channel/timer use panics, and `T.Run`, `T.Parallel`, and `T.Deadline` are disallowed inside a bubble.

## Fuzzing, benchmarks, coverage, and vet

- Fuzzing: `go test -fuzz='^FuzzDecode$' -fuzztime=60s ./internal/codec` requires one package and one fuzz target; commit failing inputs written under `testdata/fuzz/<FuzzName>/` so plain `go test` replays them.
- Benchmarks: use one `for b.Loop() { ... }` per benchmark without mixing `b.N`; setup before `b.Loop()` is excluded from timing.
- Coverage and `go vet`: `go test -cover -coverprofile=cover.out -coverpkg=./... ./...` (`-covermode=atomic` is automatic with `-race`). `go test -json` emits build failures (1.24+) and `OutputType` (1.27+). Built-in `go vet` runs `tests` (1.24+) and `stdversion` (1.27+).

## Outdated patterns

| Outdated | Current |
| --- | --- |
| `tc := tc` in loops / `ioutil.TempDir` | per-iteration variables (1.22+) / `t.TempDir()` |
| `for i := 0; i < b.N; i++` | `for b.Loop()` (1.24+; inlining fixed 1.26) |
| `context.Background()` / manual `os.Chdir` | `t.Context()` / `t.Chdir(dir)` (1.24+) |
| `GOEXPERIMENT=synctest` / `synctest.Run` | `synctest.Test` (1.25+; `Run` removed 1.26) |
| `time.Sleep` + `synctest.Wait` / real sockets in bubble | `synctest.Sleep(d)` / `net.Pipe` or `httptest.NewTestServer` (1.27+) |
