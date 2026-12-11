# Runners and commands

Use the runner that the project has. Find it in the project's configuration, in its scripts, and in its pipeline file, and run tests the way those do.

## The loop

- Run the one test you work on first, then its file, and the whole suite before the report.
- Read the first failure in full. Later failures often follow from it.
- Check the number of tests that ran. A filter with a typing mistake selects no test, and many runners report that as a pass.
- Run without watch mode and without prompts in a session of an agent, since a watching runner never ends.

## Commands

- pytest. `pytest path/test_file.py::test_name` runs one test, `-k "words"` selects by name, `-x` stops at the first failure, and `--lf` runs the tests that failed last time.
- unittest. `python -m unittest package.module.Class.test_name` runs one test.
- Vitest. `vitest run path/file.test.ts -t "name"` runs one test once, `vitest run --changed` runs the tests of changed files, and `--bail 1` stops at the first failure.
- Jest. `jest path/file.test.js -t "name"` runs one test, `--onlyFailures` runs the tests that failed last time, and `--detectOpenHandles` finds what keeps the run from ending.
- Go. `go test ./pkg -run 'TestName/case' -count=1 -race` runs one test without the cache and with the race detector.
- Rust. `cargo test name -- --nocapture` runs the tests whose name contains the word and shows their output.
- Java and Kotlin. `./gradlew test --tests 'Class.method'` and `mvn -Dtest='Class#method' test` run one test.
- .NET. `dotnet test --filter "FullyQualifiedName~Name"` selects tests by name.
- Playwright. `npx playwright test -g "title"` runs the tests with that title, and `--last-failed` runs the ones that failed last time.

## A new setup

- Choose the runner that is standard for the language and the framework of the project, and check its current version and setup in its documentation before you install it.
- Add one command to the project's scripts that runs the whole suite, and make the pipeline call that command.
- Keep the suite fast enough to run before each commit. Mark the slow tests and run them in the pipeline.
