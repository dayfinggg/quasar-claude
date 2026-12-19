# Go

Baseline targets: Go 1.27.5 (stable) and Go 1.26.12 (supported); Go 1.25 is EOL; golangci-lint v2.16.0.

## Target version and toolchain rules

Read `go` and `toolchain` in `go.mod` (or `go.work`) first. The `go` line controls compiler language semantics (such as loop-variable scoping and timer channels) as well as the minimum toolchain; file-level `//go:build go1.NN` overrides it per file. Never raise the `go` line unasked because it forces downstream upgrades. Note `go mod init` in Go 1.26 writes a `go` line one minor version behind the toolchain. Check active tooling with `go version` and `go env GOFLAGS GOTOOLCHAIN`; in offline sandboxes set `GOTOOLCHAIN=local`.

## Outdated patterns and replacements

Apply only when `go.mod`'s `go` line meets the minimum version.

| Old | Modern | Since |
| --- | --- | --- |
| `interface{}` | `any` | 1.18 |
| `x := x` loop capture before goroutine/closure | Delete it (per-iteration scope) | 1.22 |
| `for i := 0; i < n; i++` | `for i := range n` / `for range n` | 1.22 |
| Manual min/max `if` | Built-in `min`, `max`, `clear` | 1.21 |
| `sort.Slice`, manual contains/reverse/clone | `slices.SortFunc` (`cmp.Compare`), `slices.Contains`/`Index`/`Reverse`/`Clone` | 1.21 |
| Map key/value copy loops | `maps.Keys`, `maps.Values`, `maps.Clone` + `slices.Collect`/`Sorted` | 1.23 |
| `strings.Index` / `LastIndex` + slice | `strings.Cut`, `strings.CutLast` / `bytes.CutLast` | 1.18 / 1.27 |
| `strings.Split` only to iterate | `strings.SplitSeq`, `strings.Lines`, `strings.FieldsSeq` | 1.24 |
| `if v == "" { v = def }` chains | `cmp.Or(a, b, def)` | 1.22 |
| `math/rand` | `math/rand/v2` (`rand.N`, `IntN`) | 1.22 |
| `for i := 0; i < b.N; i++` | `for b.Loop()` (runs setup once, prevents DCE) | 1.24 |
| `wg.Add(1); go func(){ defer wg.Done(); ... }()` | `wg.Go(func(){ ... })` | 1.25 |
| `runtime.SetFinalizer` | `runtime.AddCleanup` | 1.24 |
| `tools.go` blank imports | `tool` directive (`go get -tool ...`, `go tool name`) | 1.24 |
| `errors.As` with pre-declared var | `errors.AsType[*T](err)` | 1.26 |
| `func ptr[T any](v T) *T` helper | `new(expr)` (for example `new(30)`) | 1.26 |
| `json:",omitempty"` on structs / `time.Time` | `json:",omitzero"` | 1.24 |
| `context.WithCancel` + `time.AfterFunc` | `context.AfterFunc`, `context.WithoutCancel`, `context.WithCancelCause` | 1.21 |
| `httputil.ReverseProxy.Director` | `ReverseProxy.Rewrite` (`Director` deprecated 1.26: clients can strip headers) | 1.26 |
| `reflect.DeepEqual` in tests | `slices.Equal`, `maps.Equal`, `google/go-cmp/cmp` | 1.21 |

Time-saving modernization: since Go 1.26, `go fix ./...` runs version-gated modernizers (`any`, `rangeint`, `minmax`, `forvar`, `stringscut`, `mapsloop`, `newexpr`; Go 1.27 adds `atomictypes`, `embedlit`, `slicesbackward`, `unsafefuncs`, removes `fmtappendf`, renames `waitgroup` to `waitgroupgo`). Preview with `go fix -diff ./...`, run twice until fixed point because fixes unlock each other, pass `-tags=...` for build-tagged files, and restrict modernization to touched scope. Library authors can mark deprecated wrappers with `//go:fix inline`.

## Go 1.24-1.27 features and traps

- Generic methods (1.27): concrete types may declare methods with their own type parameters; interface methods cannot, so a generic method cannot satisfy an interface.
- `encoding/json/v2` and `encoding/json/jsontext` (1.27): `encoding/json` is now backed by v2 (faster unmarshal; opt-out `GOEXPERIMENT=nojsonv2` is temporary). Keep `encoding/json` in existing code; do not match error message text in tests as wording can differ. Choose `encoding/json/v2` for new 1.27+ code (strictly rejects invalid UTF-8 and duplicate keys).
- Standard `uuid` package (1.27): `uuid.New`, `NewV4`, `NewV7`, `Parse`, `MustParse` for 1.27+ modules; keep existing UUID deps on older targets.
- `os.Root` (`os.OpenRoot(dir)`, 1.24): confines filesystem ops to a directory, blocking `..` and symlink traversal; use for untrusted paths instead of `filepath.Join`.
- `testing/synctest` (1.25 stable; 1.27 adds `synctest.Sleep` and in-memory `httptest.NewTestServer`): runs timer/timeout/retry tests with fake time and zero sleeps.
- Iterators (`iter.Seq[V]`, 1.23): return iterators for lazy or early-exit streams, slices for small in-memory data; when using `iter.Pull`, always `defer stop()`.
- `goroutineleak` profile (GA 1.27 via `runtime/pprof` and `/debug/pprof/goroutineleak`) catches leaked goroutines, except those blocked on globals.
- `GOMAXPROCS` (1.25+): auto-tracks Linux cgroup CPU limits unless overridden (`runtime.SetDefaultGOMAXPROCS()` restores it).
- `log/slog`: use `NewJSONHandler` (services) / `NewTextHandler` (CLIs), `LogAttrs` on hot paths, `...Context` variants for traces, `slog.LogValuer` to redact secrets, and `slog.NewMultiHandler` (1.26) for fan-out.
- Standard `http.ServeMux` (1.22+) supports method and path patterns (`"GET /items/{id}"`, `r.PathValue("id")`), avoiding router deps for simple services.

## Idioms, errors and concurrency traps

- Errors: lowercase, no trailing punctuation; wrap with `%w` at the end when callers may inspect via `errors.Is`/`errors.AsType` (use `%v` to hide cause); wrapping a pointer-to-error with `%w` breaks `errors.Is` (flagged by 1.27 `printf` vet check). Use `errors.Join` with named `err` return for multiple `defer` cleanups.
- Interfaces and slices: define small consumer-side interfaces only when a second implementation or test seam exists; prefer nil slices (`var s []T`) over `[]T{}` except where JSON `[]` vs `null` matters; keep `ctx context.Context` as first param (never in structs) and always `defer cancel()`.
- Concurrency: use `golang.org/x/sync/errgroup` (`SetLimit(n)` before `Go`) for bounded fan-out with error cancel; use `atomic.Int64`/`atomic.Pointer[T]` instead of function atomics; on graceful shutdown pass `context.WithoutCancel(ctx)` with timeout to `server.Shutdown`; never call `t.Fatal` from non-test goroutines; since Go 1.23 unreferenced timers are GC'd and timer channels are unbuffered (never poll `len(t.C)`).
- Security: use `crypto/rand` (`crypto/rand.Text`, 1.24) for tokens, `crypto/subtle.ConstantTimeCompare`, `net.JoinHostPort` (vet `hostport`), `html/template`, `http.MaxBytesReader`, explicit `http.Server` timeouts, and avoid `unsafe`/cgo unless required.

## Tooling, testing and performance

- Minimum check: `gofmt -l .` (Go 1.27 changed minor column alignment; keep unrelated diffs out), `go vet ./...`, `go build ./...`, `go test -race ./...` (add `-count=1` to bypass cache), `govulncheck ./...` (reachability-aware), `go mod tidy` (1.27 merges require blocks into one direct and one indirect block). `go test` runs `stdversion` vet by default in 1.27 to catch stdlib symbols newer than `go.mod`.
- `golangci-lint` v2 (`v2.16.0`): config requires `version: "2"`, formatters live under `formatters:`, `linters.default` replaces `enable-all`/`disable-all`, and paths are relative to the config file (`golangci-lint migrate` upgrades v1).
- Use `ignore` in `go.mod` (1.25+) to exclude non-Go trees like `node_modules` from `./...`. Check if `go get` raised the `go` line.
- Tests: table-driven with `t.Run`, `t.Helper()`, `t.TempDir()`, `t.Setenv`, `t.Cleanup`, `t.Context()` (1.24), `testing/synctest`, `go test -fuzz`.
- Perf: `go test -bench . -benchmem -count 10` + `benchstat`; `go tool pprof -http=:0 cpu.out` opens directly on flame graph (1.26+). Green Tea GC (default 1.26) and faster small-object allocation (1.27) apply automatically; commit representative production CPU profiles as `default.pgo` (`-pgo=auto`). Sort map keys via `slices.Sorted(maps.Keys(m))` for deterministic output.
