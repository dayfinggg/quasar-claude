# Testability and tests

These rules apply when the task writes or changes tests, or when the code under change is hard to test. They do not ask for tests that the task did not ask for. They ask that new code can be tested without extra machinery, and that a test added or changed is one that can fail.

## Code that can be tested

- Keep decisions in functions that take values and return values, and keep input and output in a thin layer around them. Such code is tested by calling it.
- Pass in what varies or reaches outside, such as the clock, the random source, the network client, the file system, and the configuration. A function that reads the time or the environment itself gives a different answer on each run.
- Do no real work in a constructor or at import time. Opening a connection or reading a file there makes every test pay for it.
- Reach testability by the shape of the code. Do not add an interface, a container, or a flag that exists only for tests where a plain parameter does the job.

## What to test

- Test behaviour through the public interface. A test that knows private methods, call order, or internal structure breaks on every refactoring and proves little.
- Write one behaviour in one test, and name the test by the situation and the expected outcome.
- Cover the edges of the input, which are empty, one, many, the limits, the invalid value, and the failing dependency.
- For a bug fix where tests are part of the task, first write the test that fails because of the bug, then fix the code.
- Take the expected values from the stated behaviour, and write them down before you look at what the code returns. A test derived from the implementation repeats its mistakes and finds about half as many faults.
- Check that a new test can fail. A test that passes with the behaviour removed asserts nothing.

## How to write a test

- Lay a test out as setup, one action, and checks. Keep loops, branches, and computed expectations out of it, and write the expected value as a literal.
- Let each test show what it needs. A little repeated setup is fine when it makes the test readable alone, and a shared fixture that hides the important values is not.
- Use the real object when it is fast and deterministic. Otherwise use a simple fake with working behaviour. Replace with a mock only what crosses the process boundary, and check a call on a mock only where the call itself is the result, as with a sent message.
- Wrap a third-party interface in your own small one and fake that, so the tests do not copy the behaviour of a library you do not control.
- Make tests deterministic, with no sleep, no real time, no network, no dependence on order, no state shared between tests, and a fixed seed for random data.
- Prefer many small fast tests of logic, fewer tests that join the parts with a real database or file system, and a few that drive the whole system.

## When a test fails

- A failing test is information about the code. Fix the code, or fix the test only when it asserted behaviour that the task changes.
- Do not weaken an assertion, skip a test, or special-case the test input to get a pass.
