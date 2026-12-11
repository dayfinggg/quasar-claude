---
name: debugging-failures
description: Holds the method for finding the cause of a failure. Use before the first change of every task that fixes a bug, a failing or flaky test, a crash, an error message, a wrong result, a hang, or a slowdown, also when the cause looks obvious, because a fix made before the failure is reproduced tends to patch the symptom.
---

# Debugging failures

The rules of this skill live in the files under `references/`, and this file only says which of them to read. A failure is fixed when its cause is known and removed. The work goes from a failure you can see to the first place where a value goes wrong, then to a fix there, and then to the same command that now passes.

## Steps

1. Read `references/method.md` in full before the first change.
2. Check the task against every line below, and read the file of each line that fits, in full, when the work reaches it.
   - `references/tools.md` when reading the code and one run do not show the cause, when a commit broke something that worked, or when the problem is speed
   - `references/intermittent.md` for a failure that shows only sometimes, only in the whole suite, only on one machine, or only under load
3. Reproduce the failure with a command before you change any code, and keep that command.
4. Trace the failure to its cause and fix it there, by the rules you read.
5. Run the same command again, and then the project's tests.
6. In the report name the cause in one sentence, then the fix, then the command that shows it.

Read each file whole with the Read tool, one file in each call. The code of this work also follows the skill `quasar:writing-clean-code`, so invoke that skill as well before the first edit.
