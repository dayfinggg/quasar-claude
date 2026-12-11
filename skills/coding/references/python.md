# Python

These rules add to `core.md` for Python code. Follow PEP 8 for naming and layout, and let the project's formatter and linter settle the rest.

## Types and data

- Annotate the parameters and the return value of every new function, in the syntax the project's Python version allows, as in `list[str]` and `str | None`.
- Accept the general type and return the concrete one. A parameter is `Sequence`, `Mapping`, or `Iterable` where that is all the function uses, and the return is `list` or `dict`.
- Write `object` for a value of any type, and keep `Any` for what the type system cannot express, because `Any` turns checking off for everything it touches.
- Hold structured data in a `dataclass`, preferably frozen, or in a typed model of the project's validation library. A bare `dict` or `tuple` passed through several functions hides its fields from the reader and the checker.
- Use `enum.Enum` for a fixed set of values, `pathlib.Path` for paths, `decimal.Decimal` or integer cents for money, and timezone-aware `datetime` values.

## Functions and errors

- Do not use a mutable default argument such as `[]` or `{}`, because it is created once and shared between calls. Use `None` and create the value inside.
- Catch a specific exception class and keep the `try` block around the one call that can raise it. A bare `except` or `except Exception` around a block also swallows the typo and the cancel signal.
- Raise the built-in exception that fits, such as `ValueError` or `KeyError`, or a class of the project derived from `Exception`. Wrap with `raise NewError(...) from err` to keep the cause.
- Open files, locks, connections, and transactions with `with`.
- Compare to `None` with `is`, test a type with `isinstance`, and test an empty collection by its truth value.

## Idioms

- Iterate directly, with `enumerate`, `zip`, and `dict.items()`, and build a collection with a comprehension when it fits on a line or two. Write a loop when a comprehension would nest or carry side effects.
- Use a generator for a large or streamed sequence, so the whole of it never sits in memory.
- Build a string from parts with `"".join(parts)` or an f-string, and pass log arguments separately, as in `logger.info("saved %s", name)`.
- Keep module import free of side effects, and put script entry code under `if __name__ == "__main__":`.
- Avoid module-level mutable state and `global`. A leading underscore marks a name as internal.
- In `asyncio` code call no blocking function inside a coroutine. Use the async client, or hand the call to a thread with `asyncio.to_thread`.
- Pass a timeout to every `requests`, `httpx`, `urllib`, and socket call, since the default waits without limit.
- Do not call `subprocess` with `shell=True` on a string built from input, `pickle.loads` or `yaml.load` on untrusted data, or `eval`.

## Frameworks

- In Django, fetch related rows with `select_related` and `prefetch_related` to avoid a query for each row, keep business rules out of views, and change the schema only through migrations.
- In FastAPI, declare an endpoint that calls blocking code as a plain `def`, or use async libraries inside `async def`, and describe request and response bodies as Pydantic models.
- In SQLAlchemy, bind values as parameters, scope one session to one unit of work, and choose eager loading for relations that the code reads in a loop.

## Tools

Use what the project has configured. The usual set is Ruff or Black for format, Ruff for lint, mypy or Pyright for types, and pytest or `unittest` for tests.
