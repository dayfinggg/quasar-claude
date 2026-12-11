# C#

These rules add to `core.md` for C# and .NET code. Follow the Microsoft C# coding conventions and the project's `.editorconfig`.

## Types and nulls

- Keep nullable reference types enabled, fix a warning by handling the null, and avoid the `!` operator.
- Model plain data as a `record`, prefer `init` and `readonly` to mutable setters, and use `required` for members that must be set.
- Use `var` where the type is plain from the right-hand side, pattern matching with `switch` expressions for alternatives, and `decimal` for money.
- Expose `IReadOnlyList<T>` or `IEnumerable<T>` from an interface, and do not enumerate a lazy sequence twice.

## Errors and resources

- Report a failure by throwing an exception, in place of an error code. Do not use exceptions for the normal flow, where a `TryParse` style method fits.
- Catch the specific exception that you can handle, and rethrow with `throw;` to keep the stack trace.
- Dispose every `IDisposable` with `using`, and every `IAsyncDisposable` with `await using`.
- Validate arguments at public entry points with the guard methods of the framework, such as `ArgumentNullException.ThrowIfNull`.

## Async

- Return `Task` or `Task<T>` from async methods, and keep `async void` for event handlers.
- Stay async through the whole call chain. `.Result`, `.Wait()`, and `GetAwaiter().GetResult()` block a thread and can deadlock.
- Accept a `CancellationToken` in every async method that does input or output, and pass it on.
- Start independent operations and await them together with `Task.WhenAll`.
- Use `ConfigureAwait(false)` in library code, and `Task.Run` only for work that is bound by the processor.
- Name async methods with the `Async` suffix.

## .NET

- Get an `HttpClient` from `IHttpClientFactory` or keep one shared instance, since a new client for each request exhausts sockets.
- Register services with the lifetime they need, and do not inject a scoped service into a singleton.
- In Entity Framework Core read with `AsNoTracking` where nothing is updated, load relations with `Include` or a projection to avoid a query for each row, and always pass values as parameters.
- Bind configuration to a typed options class and validate it at startup.
- Use `StringBuilder` to build a string in a loop, and write structured log messages with named placeholders.

## Tools

Use what the project has configured. The usual set is `dotnet format`, the .NET analyzers with warnings treated as errors, and xUnit, NUnit, or MSTest for tests.
