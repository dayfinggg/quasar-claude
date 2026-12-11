# TypeScript, JavaScript, and Node

These rules add to `core.md` for TypeScript and JavaScript. Keep the compiler's `strict` setting on, and do not weaken the project's compiler or lint settings to make an error go away.

## Types

- Do not write `any`. A value of unknown shape is `unknown`, and the code narrows it with `typeof`, `in`, `instanceof`, or a type guard before use.
- Avoid the `as` assertion and the non-null `!`, since both silence the compiler and check nothing at run time. Narrow the value, or validate it at the boundary with the project's schema library.
- Model alternatives as a union of object types with a shared literal field, and handle them in a `switch` whose `default` branch assigns the value to `never`, so a new case fails to compile until it is handled.
- Where the project has no convention, use a union of string literals in place of an `enum`. Use `readonly` properties and `as const` for data that does not change.
- Let inference type local variables, and annotate the parameters and return types of exported functions.
- Write the primitive types in lower case, as in `string` and `number`, and write the return type of an ignored callback as `void`.
- Validate data that comes from outside, such as JSON from the network, at run time. A type annotation on `JSON.parse` or on a fetch result is a claim that nothing checks.

## Language

- Declare with `const`, use `let` where the variable is reassigned, and do not use `var`. Compare with `===`.
- Use ES modules with named exports, and avoid a default export in new code where the project allows.
- Use `?.` and `??` for absent values. `||` also replaces `0` and the empty string.
- Do not change an argument or a shared object. Build a new value with spread, `map`, and `filter`.
- Throw only `Error` objects, with a subclass or a `cause` where the caller must tell failures apart. In `catch` the value is `unknown`, so narrow it before reading a field.

## Async

- Await every promise or return it. A promise left alone drops its error.
- Run independent awaits together with `Promise.all`, and use `Promise.allSettled` where one failure must not hide the others. An `await` inside a loop runs the calls one after another, which fits only when they depend on each other.
- Do not pass an async function to `forEach`, which does not wait for it. Use `for...of` or `map` with `Promise.all`.
- Give `fetch` a timeout through `AbortSignal.timeout`, and check `response.ok`, because a 404 or a 500 does not reject.

## Node

- Do not block the event loop with synchronous file or crypto calls, a large `JSON.parse`, or a long loop inside a request handler. Use the async form or a worker.
- Process large data as a stream with `pipeline`, which also propagates errors and closes the streams.
- Attach an `error` listener to every emitter and stream you create.
- Read configuration from the environment once at startup, validate it, and pass it on as a typed object.
- Pass arguments to a child process as an array with `execFile` or `spawn`, and never build a shell string from input.

## Tools

Use what the project has configured. The usual set is Prettier or Biome for format, ESLint with typescript-eslint for lint, `tsc --noEmit` for types, and Vitest, Jest, or `node --test` for tests.
