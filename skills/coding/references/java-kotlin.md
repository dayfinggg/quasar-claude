# Java and Kotlin

These rules add to `core.md` for code on the JVM. Follow the project's style, and where it has none follow the Google Java Style Guide or the Kotlin coding conventions.

## Java

- Make a class and its fields `final` unless change is needed, and model a plain data carrier as a `record`.
- Return an empty collection or an `Optional` where a result may be absent, and do not return `null` from a new method. Use `Optional` as a return type only, and keep it out of fields and parameters.
- Do not swallow an exception. Catch the specific type, and when you wrap it pass the cause. Do not catch `Throwable` or `Exception` around a block to keep going.
- Close resources with try-with-resources.
- Mark every overriding method with `@Override`, and override `hashCode` whenever you override `equals`.
- Program to collection interfaces such as `List` and `Map`, use generics without raw types, and prefer an `enum` or a sealed interface with pattern matching to integer or string constants.
- Use `java.time` for dates, `BigDecimal` built from a string for money, and `equals` to compare strings and boxed numbers.
- Guard shared mutable state with one lock or use the classes of `java.util.concurrent`, and run tasks on an executor that is shut down, in place of a bare thread.

## Kotlin

- Declare with `val`, use `var` where the value changes, and prefer read-only collection types in signatures.
- Use the type system for absence. Avoid `!!`, and handle a nullable value with `?.`, `?:`, or a smart cast.
- Model data with a `data class` and closed alternatives with a `sealed` interface, and keep `when` over them exhaustive with no `else` branch.
- Prefer default and named arguments to overloads, and an expression body for a one-line function.
- Launch coroutines in a scope tied to a lifecycle, in place of `GlobalScope`. Make a suspend function safe to call from the main thread by moving blocking work with `withContext`, and inject the dispatcher so a test can replace it.
- Do not catch `CancellationException` without rethrowing it, and let a long loop check for cancellation.
- Expose a read-only `StateFlow` or `Flow` and keep the mutable one private.

## Spring

- Inject dependencies through the constructor into `final` fields.
- Put `@Transactional` on the public service method that forms the unit of work. A call from the same class bypasses the proxy and runs with no transaction.
- Keep controllers thin, with validation on a request type, the rules in services, and no entity returned straight to the client.
- Fetch the relations that a loop reads with a join fetch or an entity graph, to avoid a query for each row.

## Tools

Use what the project has configured. The usual set is google-java-format or Spotless, Error Prone or SpotBugs, ktlint or detekt for Kotlin, and JUnit 5 for tests.
