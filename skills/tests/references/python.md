# Python

## pytest 9 subset commands

pytest 9.2.0 is current (requires Python 3.10+; supports Python 3.15 since 9.1).

| Need | Command |
| --- | --- |
| File, class, test, or param case | `pytest tests/test_cart.py::TestDiscount::test_unknown_code` / `pytest "tests/test_cart.py::test_total[ten-percent]"` |
| Keyword / marker | `pytest -k "discount and not slow"` / `pytest -m integration` |
| Last failures / failed first / stepwise | `pytest --lf` / `pytest --ff` / `pytest --sw` |
| Stop early / collect only / slowest | `pytest -x` / `pytest --collect-only -q` / `pytest --durations=10 --durations-min=1.0` |
| Arguments from file | `pytest @tests_to_run.txt` |

In 9.2, a single `--version` exits without loading plugins (pass `--version --version` to list plugins).

## Native TOML config and strict mode

pytest 9 supports native TOML under `[tool.pytest]` in `pyproject.toml` or `[pytest]` in `pytest.toml` / `.pytest.toml` (real TOML arrays, no mixing with `[tool.pytest.ini_options]` in one file). In 9.2, top-level options in `pytest.toml` without `[pytest]` raise an error, and split config across multiple files prints a warning.

```toml
[tool.pytest]
minversion = "9.0"
testpaths = ["tests"]
addopts = ["-ra", "--import-mode=importlib"]
strict = true
markers = ["integration: needs a running database"]
```

`strict = true` enables `strict_config`, `strict_markers`, `strict_parametrization_ids`, and `strict_xfail` (9.2 added `strict_xfail`, `strict_config`, and `strict_markers` as canonical aliases and validates marker names in `-m` when `strict_markers` is on). Pin pytest when using `strict = true` since new strict flags join it automatically. Prefer `--import-mode=importlib` with a `src/` layout and an editable install (`uv sync` or `pip install -e . --group dev`).

## pytest 8.4 and 9.x traps

- In 9.2, `indirect`, `ids`, and `scope` on `parametrize` are keyword-only; positional use raises `TypeError`.
- In 9.2, invalid `-c` paths raise `UsageError`. Missing plugins exit with code `4` (`USAGE_ERROR`), while plugin import errors exit with code `3` (`INTERNAL_ERROR`).
- Higher-scoped fixtures (class, module, package, session) defined as instance methods are deprecated in 9.1 and 9.2; move them to module level or `@classmethod`.
- In 9.2, assertion-rewrite `.pyc` caches validate via PEP 552 source hashes instead of mtime, surviving fresh CI checkouts.
- Since 8.4, `async def` tests fail without an async plugin (`pytest-asyncio` or `anyio`), and tests returning non-`None` fail.
- `pytest.approx` accepts `datetime` and `timedelta` since 9.1.
- Built-in experimental `subtests` fixture (9.0) replaces `pytest-subtests`; prefer `parametrize` when cases exist at collection time so node IDs and `--lf` work per case.
- With `unittest.mock.patch`, target where the symbol is looked up (`app.billing.send_email`), not where it is defined (`app.mail.send_email`).

## Parallelism, Hypothesis, and coverage

- `pytest-xdist` 3.9: `pytest -n auto`; `--dist loadscope` (module/class per worker), `--dist loadgroup` (`@pytest.mark.xdist_group`), `--dist worksteal` (uneven durations). Flag `-s` is unsupported under xdist.
- `pytest-randomly`: replay a failing order with `--randomly-seed=<seed>`.
- Hypothesis 6.177: `CI` env activates `ci` profile; passing `--hypothesis-seed` with `derandomize=True` warns in 6.177. Keep permanent regressions via `@example(...)`. HypoFuzz is built in since 6.171 (`pip install "hypothesis[fuzz]"`, `hypothesis fuzz`).
- `coverage.py` 7.18 + `pytest-cov` 7.1: `pytest --cov=src --cov-branch --cov-report=term-missing`. Add `patch = ["subprocess"]` under `[tool.coverage.run]` for subprocess coverage (`pytest-cov` 7 dropped automatic subprocess hooks). `coverage.py` 7.18 supports globs in `[tool.coverage.run] source`. Mutation testing uses `mutmut` 3.10.

## Outdated patterns

| Outdated | Current |
| --- | --- |
| `[tool.pytest.ini_options]` string lists | `[tool.pytest]` native TOML (9.0+) |
| `pytest-subtests` plugin / `@pytest.yield_fixture` | built-in `subtests` (9.0+) / `@pytest.fixture` with `yield` |
| Higher-scoped instance-method fixtures | module-level fixtures or `@classmethod` (9.1/9.2) |
| Positional `ids`/`indirect`/`scope` in `parametrize` | keyword-only arguments (9.2+) |
| `tmpdir` (`py.path`) / `--import-mode=prepend` | `tmp_path` (`pathlib.Path`) / `--import-mode=importlib` |
| `python setup.py test` / `pytest-runner` | `pytest` against an editable install |
