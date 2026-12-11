# Errors and reliability

These rules apply to code that can fail, which is any code that calls the network, the disk, a database, or another process, or that parses input. Every such call fails some day, and a slow answer does more harm than a fast error, because it holds a thread, a connection, and the caller.

## Handling

- Handle an error where something useful can be done about it, such as a retry, a fallback, or a message to the user. Everywhere else let it travel up unchanged or wrapped with context.
- Catch the narrowest type that you can handle. A catch of everything also catches the typo and the broken invariant, and the program runs on with bad state.
- Do not catch an error to drop it, to log it and carry on, or to return an empty value in its place. Code from language models often wraps a call this way, and the failure then shows up far from its cause as missing data.
- Tell an expected failure from a bug. Invalid input, a missing record, and an unreachable service are part of the interface and get a type or a result that the caller must handle. A broken assumption stops the operation at once and loudly.
- An error message names what failed, with which value, and what was expected. Keep the original cause attached when you wrap an error. Keep internals, secrets, and stack traces away from the end user.
- Log an error once, at the place that handles it. Logging at every level on the way up prints one failure five times.
- Do not use an error for an ordinary outcome, and do not signal a failure with null, minus one, or an empty string that a caller can forget to check.

## Resources and state

- Release what you acquire on every path, with the construct the language gives for it, such as `with`, `defer`, `using`, `try` with resources, or a destructor.
- Do the steps that can fail before the steps that change state, or put the changes into one transaction, so a failure halfway leaves the data as it was.

## Calls that leave the process

- Give every such call a timeout. Many client libraries wait forever by default, among them `urllib` and `requests` in Python, `fetch` in JavaScript, and the default HTTP client in Go.
- Retry only a failure that may pass, such as a timeout, a refused connection, or a status that says "try later". An invalid request and a bug fail the same way again.
- Limit the number of attempts, wait longer after each one with some randomness in the wait, honour a wait that the server asks for, and retry in one layer only, since retries in three layers multiply.
- A retry repeats the side effect. A timeout does not tell whether the request took effect, so a retried send may deliver twice. Retry freely only what is safe to repeat. For a write that is not, send an idempotency key that the receiver uses to drop the duplicate, or do not retry and report the unknown outcome.
- A handler of queue messages or webhooks receives duplicates and must give the same result for the same message twice.
- Where one dependency is called at volume, stop calling it for a while after repeated failures, and give it its own bounded pool, so its failure does not consume every thread.

## Limits

- Put an upper bound on everything the outside controls, which covers every number in a request such as a page size or an offset, the size of a request body, the number of items in a batch, the depth of nesting, and the time of an operation. A missing bound is an outage that one request can cause.
- Bound every queue and buffer, and when one is full, refuse new work with a clear error. An unbounded queue turns overload into memory exhaustion.
- When an optional part fails, the core operation may go on without it, and the reply or the log says what is missing. A silent default that hides lost data is a bug.

## At the edge of a service

- Map an expected failure to the specific client error that the protocol has for it, and map everything unexpected to one generic server error, with the details in the log under a request identifier.
- Check untrusted values where they enter, and reject a bad value with a client error before it reaches a query, an arithmetic operation, or an allocation.
