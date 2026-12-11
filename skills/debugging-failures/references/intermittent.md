# Failures that come and go

A failure that shows only sometimes has a hidden input. Find that input, and the failure becomes one that shows every time.

## Make it frequent

- Run the failing test many times in a loop, as in `go test -count=100`, or with a shell loop around the test command, and count the failures.
- Run the test alone, then in the whole suite, then in another order, and then in parallel. Each change of the result points to a kind of hidden input.
- Once you can make it fail every time, treat it as an ordinary failure.

## The usual hidden inputs

- State shared between tests, such as a module variable, a mutable default argument, a singleton, a cache, a row in a database, a file, or an environment variable.
- The order of tests, when one test leaves something behind and a later one trips on it. Find the polluting test by halving the set of tests that run before the victim.
- Time, which covers the clock, the time zone, daylight saving, midnight, and the end of a month or a year.
- Random values without a fixed seed, and the order of a set, a map, or a directory listing.
- Concurrency, which covers a data race, a task that is not awaited, and a timeout that is short on a loaded machine.
- The network and other services, and resources that run out, such as ports, file handles, and connections.

## Fix the input

- Give each test its own state, pass the clock and the random source in, and sort what has no order.
- Fix a race with the right synchronization. A sleep makes the failure rarer and does not remove it.
- Do not add a retry or a longer timeout to get a pass. Where the code must wait for something, wait for the condition itself with a deadline.
- Run a suspected race under the race detector of the language, which is `go test -race` in Go and ThreadSanitizer in C, C++, and Rust.

## Only on one machine

- Compare the two environments item by item. Look at the versions of the runtime and of the packages from the lock file, the operating system, the environment variables, the configuration, the data, the time zone, the locale, and the number of processors.
- For a failure that shows only in production, take the facts from its logs and metrics, and rebuild it locally with data and configuration of the same shape.
- When it cannot be rebuilt, add logging at the place you suspect and wait for the next case. In the report say what you tried, what you ruled out, and what the new logging will show.
