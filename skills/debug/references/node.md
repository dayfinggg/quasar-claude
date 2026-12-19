# Node.js diagnostics

Baseline lines: Node.js 26 Active LTS, 24 and 22 Maintenance LTS, 20 and 25 EOL ([release schedule](https://github.com/nodejs/release#release-schedule)). Check `node --version` first because probe mode, test randomization, and TypeScript flags depend on the release.

## Error and trace flags

| Flag | Purpose and caveat |
| --- | --- |
| `--enable-source-maps` | Maps traces to TS/bundled code; adds `Error.stack` overhead (omit in benchmarks). Custom `Error.prepareStackTrace` can bypass it. |
| `--trace-warnings`, `--trace-deprecation`, `--trace-uncaught` | Prints origins for warnings, deprecations, and thrown non-`Error` values. |
| `--unhandled-rejections=strict` | Fails immediately on rejected promises (default is `throw`). |
| `--stack-trace-limit=50` | V8 pass-through when default 10 frames truncate the origin. |
| `NODE_DEBUG=http,net,module` | Prints core internals; `module` exposes resolution issues. |

Log `util.inspect(err, { depth: null })` to expose nested `error.cause` chains.

## Non-interactive probe mode (Node 26.1+)

Interactive `node inspect` blocks on stdin. Node 26.1+ provides experimental non-interactive probe mode ([debugger docs](https://nodejs.org/api/debugger.html)), silencing child stdio and printing one final report:

```sh
node inspect --probe src/order.js:42 --expr "items.length" --max-hit 10 --cond "total < 0" --probe src/order.js:42 --expr "total" --json --preview -- --no-warnings src/main.js
```

Syntax rules: each `--probe <file>:<line>[:<col>]` pairs strictly with one immediately following `--expr <expr>` (repeat `--probe` for a second expression or return an object); `--max-hit <n>` (26.4+) and `--cond <expr>` (26.6+, location-scoped) follow their pair; `--` separates probe flags from child Node flags; `--timeout=<ms>` defaults to 30000. Probe mode launches a new process only and cannot attach.

On older lines, use stderr probes or `NODE_INSPECT_RESUME_ON_START=1` with `debugger`. Bind `--inspect-wait` (22.2+) and `--inspect-brk` strictly to `127.0.0.1` because exposed inspector ports permit remote code execution.

## Reports, profiles, and event loop

```sh
node --report-uncaught-exception --report-on-fatalerror --report-exclude-env --report-directory=./diag app.js
node --cpu-prof --heap-prof --diagnostic-dir=./prof app.js
node --heapsnapshot-near-heap-limit=2 --diagnostic-dir=./diag app.js
```

`--report-on-signal` dumps JSON on `SIGUSR2` (non-Windows); inspect `libuv` handles when a process refuses to exit. `--report-exclude-env` and `--report-exclude-network` strip secrets and host names.

`.cpuprofile` JSON (`nodes`, `samples`, `timeDeltas`) can be summed by self time via a quick script. `--heapsnapshot-near-heap-limit` and `v8.writeHeapSnapshot()` pause the main thread and can double memory usage, so avoid them in memory-tight containers.

Avoid Clinic.js: its repository warns it is unmaintained and may yield inaccurate results ([node-clinic](https://github.com/clinicjs/node-clinic)).

Use `AsyncLocalStorage` rather than discouraged raw `async_hooks`, check stalls via `perf_hooks.monitorEventLoopDelay()` and `performance.eventLoopUtilization()`, and subscribe to `diagnostics_channel` (`http.client.request.start`) instead of monkey-patching.

## Test runners

```sh
node --test --test-name-pattern="parses empty" --test-isolation=none --test-concurrency=1 test/
node --test --test-randomize --test-random-seed=1234 test/
node --test --test-rerun-failures=.failures test/
```

`--test-randomize` and `--test-random-seed` arrived in Node 26.1 (passing a seed enables randomization automatically; incompatible with `--watch`). `--test-isolation=none` exposes cross-file shared state.

| Task | Vitest | Jest |
| --- | --- | --- |
| Filter by name | `vitest run -t "name"` | `jest -t "name"` |
| Fail fast | `--bail=1` | `--bail=1` |
| Single process | `--no-file-parallelism` | `--runInBand` |
| Shuffle with seed | `--sequence.shuffle.tests --sequence.seed=N` | `--randomize --seed=N` |
| Repeat tests | `--repeats=N` | Use `scripts/repeat.py` |
| Open handles | None built in | `--detectOpenHandles` |

## Direct TypeScript execution

Type stripping is default (23.6/22.18+) and stable (25.2/24.12+); Node 26.0 removed `--experimental-transform-types` ([TypeScript docs](https://nodejs.org/api/typescript.html)). It requires WebAssembly (`ERR_WEBASSEMBLY_NOT_SUPPORTED` if unavailable), skips type checking, ignores `tsconfig.json`, requires explicit file extensions, refuses `node_modules`, and rejects `enum`, runtime `namespace`, parameter properties, and decorators (`ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX`). Compare against compiled output or `tsx` when behavior diverges.
