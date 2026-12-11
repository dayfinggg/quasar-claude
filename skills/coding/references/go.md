# Go

These rules add to `core.md` for Go code. Format with `gofmt`, and follow Effective Go and the Go Code Review Comments.

## Errors

- Return an `error` as the last result and check it at once. Do not discard it with `_`, and do not use `panic` for a failure that a caller can expect.
- Handle the error first and return, so the normal path stays at the left margin.
- Add context when you pass an error up, with `fmt.Errorf("load config: %w", err)`. Use `%w` when the caller may inspect the cause with `errors.Is` or `errors.As`, and write the message in lower case with no final period.
- Declare a sentinel error or an error type only for a failure that callers tell apart.

## Interfaces and types

- Define an interface in the package that uses it, with the one or two methods that use needs, and return concrete types from constructors.
- Make the zero value useful where you can, so a type works without a constructor.
- Name with mixed caps, keep initialisms in one case as in `userID` and `HTTPServer`, leave `Get` off getters, and do not repeat the package name in an identifier.
- Choose pointer or value receivers for a type and keep to one kind. Use a pointer receiver when a method changes the value or the struct holds a lock.

## Context and resources

- Pass `context.Context` as the first parameter of every function on a request path, do not store it in a struct, and honour its cancellation in loops and blocking calls.
- Call `defer` to release a resource right after acquiring it, and check the error of `Close` on a file that was written.
- Give every `http.Client` a `Timeout`, give every server its read and write timeouts, and close the response body.

## Concurrency

- Know how each goroutine ends before you start it. Tie it to a context or a closed channel, and wait for it with `sync.WaitGroup` or `errgroup`.
- Share memory by communicating over channels, or guard it with a mutex that sits next to the fields it protects. Do not copy a struct that contains a mutex.
- Let the sender close a channel, and bound the number of goroutines that work on a queue.
- Run the tests with `-race` when the change touches concurrent code.

## Idioms

- Keep packages small and named for what they provide. Avoid names such as `util` and `common`.
- Write table-driven tests with `t.Run` for each case.
- Preallocate a slice with `make` when the length is known, and use `strings.Builder` to build a string in a loop.
- Take random values for secrets from `crypto/rand`.

## Tools

Use what the project has configured. The usual set is `gofmt` or `goimports` for format, `go vet` and `staticcheck` or `golangci-lint` for lint, and `go test` for tests.
