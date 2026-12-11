# Cases and expected values

These rules decide which tests to write and what each one expects.

## Where the expected value comes from

- Take each expected value from the stated behaviour, and work it out by hand from the rule. Do not run the code and paste what it returned, because such a test passes for the bug as well.
- When the stated behaviour and the code disagree, the statement wins in the test. The test then fails, and that failure is the finding to report.
- Call a behaviour unstated only after you have read the README and the documentation of the project and searched it for the names in the code. For such a behaviour a test can only record what the code does now. Name such a test as a record of current behaviour, and ask about a result that looks wrong.

## Which cases

- Write one test at each boundary of each rule, with the value just below it, the value on it, and the value just above it. Words such as "or more", "at least", "up to", "before", and "between" name a boundary, and the value they name gets its own test.
- Cover the classes of input, which are the usual value, the empty one, one element, many elements, the largest allowed, and each invalid kind.
- Give each stated error a test that checks the kind of the error and that nothing was changed.
- Where two rules combine, choose numbers for which the order of the rules changes the result, and odd amounts for which rounding shows.
- Leave out tests of the framework, of private functions, and of code with no logic.
- Coverage shows which lines ran, not which results were checked. Use it to find code that no test touches, and do not write tests to reach a number.

## How a test reads

- One test checks one behaviour, and its name says the situation and the expected outcome.
- Write the expected value as a literal. A test that computes its expectation with the same formula as the code proves nothing.
- Assert the exact value. A check that a result is not empty or is of some type passes for a wrong result.
- Follow the project in where tests live, how they are named, and which runner and helpers they use.

## Can the tests fail

- After the tests pass, break the code in a small way, such as a flipped comparison, a changed constant, or a removed line, and run them. A test must fail. Put the code back afterwards.
- Do that for each rule that matters. Where the project has a mutation tool, such as mutmut, Stryker, or cargo-mutants, run it on the changed code.
- For a bug, see the new test fail before the fix and pass after it.

## Tests that already exist

- A failing test that you did not write is information about the code. Change its expected value only when the task changes that behaviour.
- Do not delete a test, skip it, loosen its assertion, or special-case its input to get a pass.
