# Python diagnostics

Baseline versions: CPython 3.15 feature release, 3.14 bugfix, 3.10 EOL October 2026 ([version status](https://devguide.python.org/versions/)). Check `python -VV` first because remote attach (3.14) and `profiling.sampling` (3.15) are version-gated.

## Interpreter flags and non-interactive pdb

| Flag or env var | Since | Purpose |
| --- | --- | --- |
| `-X dev` | 3.7 | Enables debug memory hooks, asyncio debug mode, `faulthandler`, and default warnings. |
| `-W error` | 3.0 | Escalates warnings into exceptions with tracebacks. |
| `-X faulthandler` | 3.3 | Prints Python (and 3.14+ C) stacks on segfaults and aborts. |
| `-X importtime=2` | 3.14 | Profiles import times and marks cached modules. |
| `-X tracemalloc=25` | 3.4 | Captures 25-frame allocation tracebacks. |
| `-X perf` | 3.12 | Exposes Python function names to Linux `perf`. |
| `PYTHONBREAKPOINT=0` | 3.7 | Disables stray `breakpoint()` calls in headless runs. |
| `NO_COLOR=1` / `PYTHON_COLORS=0` | 3.13 | Strips ANSI escapes when redirecting tracebacks to files. |

Drive `pdb` over stdin so EOF terminates cleanly (`exceptions` 3.13+ navigates chained exceptions; `pdb.set_trace(commands=[...])` 3.14+ runs preset commands) ([pdb](https://docs.python.org/3/library/pdb.html)):

```sh
printf 'bt\np locals()\nexceptions\nquit\n' | python -m pdb -c continue script.py
```

## Live attach, hangs, and crashes

Python 3.14+ supports safe external attach ([remote debugging](https://docs.python.org/3/howto/remote_debugging.html)). Attaching requires the exact same minor version and free-threading build; on Linux it needs matching UID plus permissive `ptrace_scope` or `--cap-add SYS_PTRACE`. Targets opt out via `PYTHON_DISABLE_REMOTE_DEBUG=1`.

| Command | Since | Output |
| --- | --- | --- |
| `python -m profiling.sampling dump -a <pid>` | 3.15 | One-shot snapshot of all threads with GIL/CPU state (`-a` is required; without it only the main thread prints; add `--native` for C frames). |
| `python -m asyncio pstree <pid>` | 3.14 | Await tree of live tasks with cycle detection (`ps` gives a flat table). |
| `sys.remote_exec(pid, "probe.py")` | 3.14 | Runs a script at the target's next safe point; write output to a file. |
| `py-spy dump --pid <pid> --locals` | any | External stacks with locals; py-spy 0.4.4 supports up to 3.15 and free-threaded builds. |

Avoid interactive `python -m pdb -p <pid>` without a terminal. For silent hangs in scripts, add `faulthandler.dump_traceback_later(timeout, exit=True)`; since 3.14, `faulthandler.enable(c_stack=True)` and `dump_c_stack()` add C stacks ([faulthandler](https://docs.python.org/3/library/faulthandler.html)).

## CPU and memory profiling

CPython 3.15 adds the Tachyon sampling profiler ([profiling.sampling](https://docs.python.org/3/library/profiling.sampling.html)) and deprecates `profile` for `profiling.tracing` (removal in 3.17):

```sh
python -m profiling.sampling run --mode=wall --pstats script.py
python -m profiling.sampling attach --mode=cpu -d 10 --collapsed <pid>
```

`--mode` supports `wall`, `cpu`, `gil`, or `exception`; add `--async-aware` (`--async-mode running|all`) to walk `await` chains. Avoid `--live` (interactive TUI). On older versions, use `pyinstrument -r text script.py` (5.1.4), `py-spy record --format speedscope -o prof.json --pid <pid>`, or `scalene run -o out.json script.py` (2.4.0).

`tracemalloc` misses C-extension allocations; use memray 1.21 on Linux/macOS ([memray](https://bloomberg.github.io/memray/run.html)) with `PYTHONMALLOC=malloc` when checking `--leaks` so arena pooling does not hide freed blocks:

```sh
PYTHONMALLOC=malloc memray run --native -o cap.bin script.py
memray stats --json cap.bin
memray flamegraph --leaks cap.bin -o leaks.html
```

## asyncio and free-threaded builds

`PYTHONASYNCIODEBUG=1` (or `-X dev`) flags callbacks over 100 ms, unawaited coroutines, and cross-thread calls; `asyncio.print_call_graph()` (3.14+) prints the current task's await chain. Keep references to background tasks or GC destroys them while pending.

Free-threaded builds (supported since 3.14) silently re-enable the GIL with a warning when importing an unsupported C extension; check `sys._is_gil_enabled()` and toggle `-X gil=1` vs `-X gil=0` (or `PYTHON_GIL`) to isolate thread races ([free-threading](https://docs.python.org/3/howto/free-threading-python.html)).

## pytest, Hypothesis, and uv

pytest 9.2 requires Python 3.10+. Avoid interactive `--pdb` and `--trace`.

| Task | Command |
| --- | --- |
| Rerun failures / step one | `pytest --lf -x` / `pytest --sw` |
| Locals and full summary | `pytest -l --tb=long -rA` |
| Dump threads on hang | `pytest -o faulthandler_timeout=60` |
| Replay random order | `pytest --randomly-seed=N` (disable via `-p no:randomly`) |
| Isolate xdist workers | `pytest -n 0` or `--dist loadfile` |
| Replay Hypothesis seed | `pytest --hypothesis-seed=N` (`@settings(print_blob=True)` emits `@reproduce_failure`) |

Reproduce version issues cleanly via `uv run --isolated --with pkg==1.2.3 --python 3.13 python repro.py`, inspect environments with `uv pip list --format json` and `uv pip check`, or trace pip's resolver via `pip install --dry-run --ignore-installed --quiet --report - <pkg>`.
