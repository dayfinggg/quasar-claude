---
name: debug
description: "Guides root-cause debugging, delta reduction, git bisection, flaky-failure reproduction, non-interactive debuggers, profilers, and heap checks across Node, browser, Python, Go, Rust, JVM, and .NET. Triggers on crashes, hangs, races, leaks, regressions, wrong results, or intermittent test failures."
---

# Debugging

Resolve every `references/` and `scripts/` path from the directory containing this `SKILL.md` (not the repo cwd). Detailed checklists, recipes, and tables live only in the linked files below, so read every matching reference before editing or running commands.

## Read before acting

Pair the runtime file with `concurrency.md`, `profiling-and-memory.md`, or `bisect-and-reduce.md` when symptoms overlap.

| Task involves | Read |
| --- | --- |
| Regressions, `git bisect`, oversized inputs, probes | [references/bisect-and-reduce.md](references/bisect-and-reduce.md) |
| Flaky tests, races, deadlocks, hangs, async bugs | [references/concurrency.md](references/concurrency.md) |
| Repeated runs with per-run timeout and failure log | [scripts/repeat.py](scripts/repeat.py) |
| Slowdowns, GC, memory growth, OOM | [references/profiling-and-memory.md](references/profiling-and-memory.md) |
| Node.js, TypeScript, V8, Vitest, Jest | [references/node.md](references/node.md) |
| Browser, front end, Playwright, Puppeteer, DevTools MCP | [references/browser.md](references/browser.md) |
| Python, asyncio, free-threaded builds, pytest, uv | [references/python.md](references/python.md) |
| Go, Delve, pprof, traces, synctest | [references/go.md](references/go.md) |
| Rust, Cargo, Miri, sanitizers, loom, nextest | [references/rust.md](references/rust.md) |
| Java, Kotlin, JVM, JFR, async-profiler | [references/jvm.md](references/jvm.md) |
| .NET, C#, SOS dumps, dotnet-trace | [references/dotnet.md](references/dotnet.md) |

## Baseline

- Lock a deterministic single-command reproduction (or baseline failure rate) before editing, and trace full errors back to their source.
- Run debuggers non-interactively with explicit timeouts, test one falsifiable hypothesis per edit, and revert failed experiments immediately.
- Add a direct regression test that fails without the fix and re-run repetition checks for intermittent bugs.

## Related skills

Use `tests` for CI flake quarantine and suite design.
