# Isolation and test doubles

These rules apply to tests of code that reaches a database, the network, the clock, the file system, or random values.

## Each test stands alone

- A test creates the state it needs and leaves none behind, so the tests pass in any order and in parallel.
- Give each test fresh storage, which is a new temporary directory, an empty database, or a transaction that is rolled back at the end.
- Set an environment variable or a global setting through the fixture of the runner that restores it, such as `monkeypatch` in pytest.

## Real, fake, or mock

- Use the real thing when it is fast and gives the same result each time. That covers pure code, the file system in a temporary directory, and a local database.
- Test database code against the engine that production uses, started locally or in a container. Another engine accepts SQL and types that the real one refuses.
- Where the real thing is slow or outside your control, use a fake, which is a small working stand-in such as an in-memory store or a local HTTP server.
- Use a mock only at the edge of the process, for a remote service, the mail, or a payment. Check a call on a mock only where the call itself is the result.
- Do not mock the unit under test or the data it works on. A test with more setup of mocks than checks tests the mocks.

## Sources of change

- Pass the clock in, or freeze it with the tool of the runner, such as fake timers in Vitest and Jest or `time-machine` in Python. Do not sleep in a test. Wait for a condition with a deadline.
- Fix the seed of random data, or assert a property that holds for every value.
- Make no real network call in a test. Serve recorded or hand-written answers from a local fake.
- Sort a result that has no order before you compare it.

## A test that fails only sometimes

- Such a test has a hidden input, which is shared state, the order of tests, time, random values, or concurrency. Find that input and remove it.
- A retry and a longer timeout hide the failure and leave the fault, so do not add them to get a pass.

## Data for tests

- Build the data inside the test, and write out only the fields that matter for the case. Give the rest through a small builder function.
- Run the project's migrations to create the test database, so the tests use the real schema.
