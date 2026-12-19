---
name: debug
description: "Guides root-cause debugging, delta reduction, git bisection, flaky-failure reproduction, non-interactive debuggers, profilers, and heap checks across Node, browser, Python, Go, Rust, JVM, and .NET. Triggers on crashes, hangs, races, leaks, regressions, wrong results, or intermittent test failures."
---

# Debugging

## Method

1. Lock in a deterministic single-command reproduction before changing code; for intermittent bugs, measure the baseline failure rate first.
2. Shrink large inputs or paths via delta debugging (halving input, config, or code) until every remaining element is needed.
3. Read the complete error, full stack trace, chained inner causes, and preceding logs to locate the first project frame; trace bad state backward to its creation point rather than patching the throw site.
4. Test one falsifiable hypothesis per edit and revert failed experiments immediately.
5. After three consecutive failed hypotheses, audit base assumptions: fresh build output, actual loaded file or shadowed package path, no stale server on the port, matching env vars and cwd, and exact test filter.
6. Search sibling call sites for the same defect once proven, and keep a short hypothesis log in a scratch file during long investigations.

## Non-interactive execution

Run debuggers only in batch, probe, or snapshot-and-exit mode, guard hang-prone commands with explicit timeouts, and redirect verbose output to a scratch file so the first error is not truncated.

Probe data-handoff boundaries with values, types, and identities tagged with a unique marker (such as `DBG-7f3`), writing to stderr or a file because runners buffer stdout. Place midpoint assertions in long pipelines to binary-search state corruption.

## Mitigations and upstream bugs

Null checks for impossible states, broad catches, retries, sleeps, raised timeouts, pinned dependencies, and loosened assertions hide defects. Use them only as explicit mitigations when the cause lies outside the codebase, stating what they mask. When a minimal case still fails on the latest dependency or runtime, check changelogs and issue trackers, cite the upstream issue or release, and preserve the minimal reproducer.

## Intermittent failures and verification

Quantify flaky failure rates before and after editing with [scripts/repeat.py](scripts/repeat.py), which enforces per-run timeouts and captures the first failure log:

```sh
python <skill-dir>/scripts/repeat.py --runs 50 --timeout 60 --log <scratch>/fail.log -- <command>
```

A single argument after `--` runs via the shell, so quote pipelines as one string. Amplify rare flakes with fixed-seed shuffling, varied worker counts, CPU load, or race detectors before fixing. Add a regression test at the lowest layer triggering the cause directly (not via timing luck), confirm it fails when the fix is reverted, and match or exceed pre-fix repetition counts. For CI flake quarantine, retries, and suite design, use the `tests` skill.

## Reference files

| Read when | File |
| --- | --- |
| Commit, merge, dependency, or config regression, or oversized failing input | [references/bisect-and-reduce.md](references/bisect-and-reduce.md) |
| Flaky test, data race, deadlock, hang, or async interleaving bug | [references/concurrency.md](references/concurrency.md) |
| Slowdown, GC overhead, memory growth, or out-of-memory failure | [references/profiling-and-memory.md](references/profiling-and-memory.md) |
| Node.js or TypeScript runtime, V8 profiles, Vitest, or Jest | [references/node.md](references/node.md) |
| Browser, front end, Playwright, Puppeteer, or `chrome-devtools-mcp` | [references/browser.md](references/browser.md) |
| Python, asyncio, free-threaded builds, pytest, Hypothesis, or uv | [references/python.md](references/python.md) |
| Go, Delve, pprof, execution traces, or synctest | [references/go.md](references/go.md) |
| Rust, Cargo, Miri, sanitizers, loom, or nextest | [references/rust.md](references/rust.md) |
| Java, Kotlin, JVM, JFR, async-profiler, Gradle, or Maven | [references/jvm.md](references/jvm.md) |
| .NET, C#, SOS dumps, dotnet-trace, VSTest, or Microsoft.Testing.Platform | [references/dotnet.md](references/dotnet.md) |
