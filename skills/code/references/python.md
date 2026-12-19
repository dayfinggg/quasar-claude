# Python

Baseline targets: Python 3.15.3 (stable), 3.14, 3.13, uv 0.13.17, ruff 0.17.7, ty 1.5.0, pytest 9.2.0, Pydantic 2.14.4.

## Target detection and release boundaries

Read `requires-python` in `pyproject.toml`, `.python-version`, CI matrix, Docker base image and lock file (`uv.lock`, `poetry.lock`, `pdm.lock`). Run commands via the project's environment (`uv run python -VV`), never system Python. Write for the `requires-python` floor and never raise it unasked.

- Support status: 3.15 (Oct 2026) and 3.14 receive bugfixes; 3.13, 3.12 and 3.11 receive security fixes only (3.11 ends Oct 2027); 3.10 is EOL since Oct 2026.
- Free-threading (no GIL) is officially supported since 3.14 (PEP 779) as an optional build (~1-10% single-thread cost, higher memory); the 3.15 JIT remains experimental. Detect with `sysconfig.get_config_var("Py_GIL_DISABLED")` and `sys._is_gil_enabled()`; an incompatible C extension silently re-enables the GIL on import with a warning. Never share one iterator across threads.

| Floor | Features that change idioms | Caveat |
| --- | --- | --- |
| 3.12+ | `type X = ...`, `class Box[T]` / `def f[T](...)` (PEP 695), `@override`, `itertools.batched` | Below 3.12 keep `TypeVar` and `TypeAlias` |
| 3.13+ | `TypeIs`, `ReadOnly` in `TypedDict`, type parameter defaults, `warnings.deprecated`, `batched(..., strict=True)` | `TypeIs` narrows both `if` and `else` branches, unlike `TypeGuard` |
| 3.14+ | Lazy annotations (PEP 649), t-strings `t"..."` (PEP 750), `except A, B:` (PEP 758), `compression.zstd`, `Path.copy()`/`move()`, `InterpreterPoolExecutor`, `python -m asyncio ps/pstree PID` | `except A, B:` has no `as` clause and is a syntax error on <=3.13; `from __future__ import annotations` still needed on <=3.13; `return`/`break`/`continue` in `finally` emits `SyntaxWarning` (PEP 765) |
| 3.15+ | `lazy import` (PEP 810), UTF-8 default text encoding (PEP 686), `frozendict` (PEP 814), `sentinel` (PEP 661), comprehension unpacking `*`/`**` (PEP 798), `profiling.sampling` (Tachyon), `TaskGroup.cancel()`, `TypeForm` (PEP 747), closed `TypedDict` | Floor 3.15 is still rare; `lazy import` is module-level only (illegal in functions, classes, `try`, or `*` imports) and breaks modules with import-time registration side effects; keep `encoding="utf-8"` when supporting <=3.14 |

## Outdated patterns and replacements

| Old | Modern | Notes |
| --- | --- | --- |
| `typing.List`, `Dict`, `Union`, `Optional`, `Callable` | `list[int]`, `int \| str`, `int \| None`, `collections.abc.Callable`, `type[C]` | `typing.ByteString` slated for removal in 3.17 (use `collections.abc.Buffer`) |
| `datetime.utcnow()` | `datetime.now(UTC)` (`from datetime import UTC`, 3.11+) | `utcnow` deprecated since 3.12 and naive; use `timezone.utc` on 3.10 |
| Bare `zip(a, b)` | `zip(a, b, strict=True)`, `itertools.pairwise`, `itertools.batched` | Prevents silent truncation |
| String choice constants | `StrEnum` (3.11+) or `Literal` | Works anywhere `str` is expected |
| `NamedTuple("P", [...])` keyword form | `class P(NamedTuple):` | Keyword form removed in 3.15 |
| `_MISSING = object()` | `sentinel` (3.15+) | On <=3.14 keep an enum or private sentinel type |
| `Pydantic v1` (`from_orm`, `update_forward_refs`, `allow_mutation`) | Pydantic v2 (`model_validate`, `model_dump`, `model_rebuild`, `ConfigDict(frozen=True, from_attributes=True)`, `TypeAdapter`) | Parse once at boundaries so `Any` from `json.loads` never leaks inward |
| `asyncio.iscoroutinefunction`, event loop policies | `inspect.iscoroutinefunction`, `asyncio.run(main(), loop_factory=...)` | Deprecated for removal in 3.16 |
| `profile` module | `profiling.sampling` (3.15+) or `cProfile`/`py-spy` | `profile` deprecated for removal in 3.17 |
| `@lru_cache` / `@cache` on an instance method | Module-level function or per-instance cache | Caching on a method retains `self` forever and leaks memory |
| `logger.info(f"...")` | `logger.info("%s done", name)` | Defers string formatting unless emitted |

## Tooling and workflow

Follow existing project configs in `pyproject.toml`, lock files and CI; never swap formatters or type checkers unasked.

- `uv`: run commands with `uv run pytest`, `uv run ruff check --fix`, `uv run ruff format`; add deps with `uv add` (`--dev`, `--group`, `--optional`), never `pip install` inside a uv project. Put dev tools in `[dependency-groups]` (PEP 735), not `[project.optional-dependencies]`. For standalone scripts, use PEP 723 inline metadata via `uv add --script file.py pkg` and run with `uv run file.py`. Run one-off tools with `uvx`. In CI enforce lock consistency with `uv sync --locked` or `uv lock --check`, and use `exclude-newer = "1 week"` (RFC 3339 or friendly duration) in `[tool.uv]` for supply-chain cooldowns.
- `ruff`: reads `requires-python` unless `target-version` is set. Use `extend-select` rather than `select` (which wipes defaults), and enable `I` explicitly for import sorting (`ruff check --select I --fix`). Never mix `ruff format` with Black. `PLW1514` (missing encoding) requires `--preview`.
- Type checkers: `ty` 1.x (1.5.0) supports gradual adoption via `ty check --update-baseline`; keep `mypy` (`[tool.mypy]` required in `pyproject.toml`) or `pyright` (`pyrightconfig.json` beats `pyproject.toml`) where configured.
- `pytest` 9: supports native TOML under `[tool.pytest]` (never combine with `[tool.pytest.ini_options]`). Set `strict = true` to enable strict config, markers, parametrize IDs and xfail together. Use `tmp_path` and `pytest.raises(Err, match=...)`.

## Language, async and security traps

- Data models: use `@dataclass(frozen=True, slots=True, kw_only=True)` for internal values and Pydantic v2 for untrusted boundaries. Beware `slots=True` fails if `__slots__` is already defined or a base `__init_subclass__` takes arguments; use `field(default_factory=list)` for mutable defaults.
- `t"..."` templates (3.14+) produce a `Template` (not `str`) so consumer libraries safely separate static text from interpolated values (SQL, HTML); keep f-strings for plain text.
- `asyncio`: prefer `asyncio.TaskGroup` (3.11+) and `async with asyncio.timeout(s):` over `gather` (which leaves sibling tasks running on first error). Always keep a strong reference to bare `asyncio.create_task()` results because the loop holds weak references and tasks can be garbage-collected mid-flight. Use `except*` for `ExceptionGroup`, `err.add_note(...)` (3.11+) for traceback context, and `asyncio.to_thread()` for blocking I/O (under the GIL, CPU work in `to_thread` still blocks the loop; use `ProcessPoolExecutor` or `InterpreterPoolExecutor`).
- Security traps: never unpickle untrusted data; always use `yaml.safe_load`; pass argument lists with `shell=False` and `timeout=` to `subprocess.run` (avoid `getoutput`/`getstatusoutput`); pass `filter="data"` to `tarfile.extractall` on <=3.13 (default from 3.14); check paths with `Path.resolve().is_relative_to(base)`; never use `assert` for validation or auth (stripped under `-O`); pass `timeout=` to every `requests` call (default is infinite); never use `tempfile.mktemp`; use `secrets` and `secrets.compare_digest`.
