# Ruby

These rules add to `core.md` for Ruby code. Follow the community Ruby Style Guide and the project's RuboCop configuration.

## Naming and methods

- End a predicate method with `?` and leave off an `is_` prefix. Give a method a `!` only when a safe version without it exists.
- Prefer keyword arguments to optional positional arguments and to a trailing options hash, so the call site names each value.
- Keep methods short and let the last expression be the return value. Use a guard clause to leave early.
- Do not change a parameter unless that is the purpose of the method, and do not change a collection while iterating over it.
- Use a module for a set of functions with no instances, and prefer composition to inheritance and to reopening core classes.

## Idioms

- Iterate with `each`, `map`, `select`, and `reduce`, and never with `for`.
- Use `&.` for a value that may be nil, and `fetch` on a hash where a missing key is an error.
- Freeze constants that hold mutable objects, and add the frozen string literal comment where the project uses it.
- Avoid `method_missing`, `send` with input from outside, and other metaprogramming where a plain method does the job, because such code cannot be searched for.

## Errors

- Rescue a specific class. A bare `rescue` catches `StandardError`, and rescuing `Exception` also catches signals and exit.
- Do not use exceptions for the normal flow, and never leave a `rescue` empty.
- Derive the project's error classes from `StandardError`, and release resources with a block form or `ensure`.

## Rails

- Load the relations that a loop reads with `includes`, to avoid a query for each row.
- Accept request data only through strong parameters, and pass values to queries as bound parameters or hashes, never by string interpolation.
- Keep controllers and models thin, with rules that span models in plain service objects, and enforce uniqueness and presence in the database as well as in validations.
- Change the schema only through reversible migrations, and add an index for every foreign key.
- Move slow work into a background job, and make the job safe to run twice.

## Tools

Use what the project has configured. The usual set is RuboCop for format and lint, and RSpec or Minitest for tests.
