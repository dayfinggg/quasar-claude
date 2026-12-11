---
name: writing-tests
description: Holds the rules for writing and changing automated tests. Use before the first test of every task that writes, extends, fixes, or reviews tests or sets up a test runner, in any language, also for one test, because a test whose expected value comes from what the code returns repeats the mistakes of the code.
---

# Writing tests

The rules of this skill live in the files under `references/`, and this file only says which of them to read. A test is worth having when it fails for a wrong program and passes for a right one. So its expected values come from what the program is meant to do, and each test is seen to fail at least once.

## Steps

1. Read `references/cases.md` in full before the first test.
2. Check the task against every line below, and read the file of each line that fits, in full, before you write that part.
   - `references/isolation.md` for code that reaches a database, the network, the clock, the file system, or random values, and for a test that fails only sometimes
   - `references/runners.md` for running one test or the suite, for a new test runner, and for tests in a pipeline
   - `references/browser.md` for a test of a page or a component through what the user sees
3. Find where the behaviour is stated before you write a test. List the files of the project, and read its README and every document that describes the code under test, then the issue and the user's words. Write down each rule and each boundary they state before you read what the code returns.
4. Write the tests from that list, and run them.
5. When a test from the stated behaviour fails, the code breaks the rule. Keep the expected value, and say in the first sentence of the report which rule the code breaks. Change the code only when the task covers that.
6. Check that the tests can fail. Break one rule in the code, see a test fail, and put the code back.

Read each file whole with the Read tool, one file in each call, and send the calls of one step together. The code of this work also follows the skill `quasar:writing-clean-code`, so invoke that skill as well before the first edit.
