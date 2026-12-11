# C and C++

These rules add to `core.md` for C and C++ code. For C++ follow the C++ Core Guidelines, and for C the SEI CERT C Coding Standard.

## C++ resources

- Tie every resource to an object that releases it in its destructor. Write no `new`, `delete`, `malloc`, or `free` in application code.
- Own through `std::unique_ptr` created with `std::make_unique`, and use `std::shared_ptr` only where ownership is truly shared. A raw pointer or a reference never owns.
- Pass a smart pointer as a parameter only where the function takes part in ownership. Otherwise pass a reference, or a raw pointer where null is allowed.
- Follow the rule of zero, with members that manage themselves and no hand-written destructor, copy, or move. When you must write one of the five, declare all five.

## C++ interfaces

- Pass a sequence as `std::span` and a read-only string as `std::string_view`, never as a pointer with a length, and do not keep a view longer than the data lives.
- Mark with `const` everything that does not change, declare single-argument constructors `explicit`, and use `enum class`.
- Avoid adjacent parameters of the same type that a caller can swap. Give them distinct types or a struct.
- Avoid non-const globals and singletons.
- Use `override` on every overriding function, and give a polymorphic base class a virtual destructor.

## C++ errors

- Establish the invariant in the constructor and throw when that fails. Throw by value, catch by const reference, and keep destructors, `swap`, and move operations from throwing, marked `noexcept`.
- Where the project compiles without exceptions, return `std::optional` or `std::expected`, and check every result.

## C

- Check the result of every allocation and every call that can fail, and free on every path. A single exit block reached with `goto` keeps the cleanup in one place.
- Pass a size with every buffer, and use the bounded functions, as in `snprintf` for `sprintf`. Leave room for the string terminator.
- Initialize every variable, set a pointer to `NULL` after `free`, and never use memory after it is freed.
- Check arithmetic on sizes and indexes for overflow before the operation, and validate every index against the bounds.
- Never pass untrusted text as a format string.

## Both

- Compile with warnings on and treated as errors, and run the tests under the address and undefined-behaviour sanitizers.
- Avoid macros where a constant, an inline function, or a template does the job.
- Guard data shared between threads with a mutex held through `std::lock_guard` or `std::scoped_lock`, or use atomics for a single value.

## Tools

Use what the project has configured. The usual set is `clang-format`, `clang-tidy`, the sanitizers, and GoogleTest or Catch2 for tests.
