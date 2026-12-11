# Method

These rules hold for every failure, from a red test to a complaint in a sentence.

## See the failure

- Run the failing test or command before you edit anything, and read what it prints. The run proves that you look at the right failure, and it is the check for the fix.
- When the report is words with no test, build the failure from it. Write the shortest command or script that takes the input from the report and shows the expected and the actual result.
- When the failure does not show on your side, find what differs from the place where it does, such as versions, configuration, data, time zone, and locale. Do not fix by guess.
- Read the whole error. Take the message, the frame of project code nearest to the raise, and the first error in a log, since later errors are often its echoes.

## Find the cause

- State a guess that an observation can prove wrong, which says what is wrong and where. Then make that observation, with a printed value, a debugger stop, or an assertion.
- Change one thing between two runs, and undo a change that did not help before the next one.
- Cut the search in half each time. Halve the input until the smallest failing one is left, check the state in the middle of the path, and search the history with `git bisect`.
- Follow the wrong value back from the place where the failure shows to the place where the value first goes wrong. That place is the cause, and the line that raises is the symptom.
- After three guesses that failed, stop and check what you took for granted. Check that the code you edit is the code that runs, on this branch, in this build, without a stale cache or a second install.

## Fix the cause

- Fix the place that makes the wrong value, so every caller gets the fix. A guard at the crash site, a caught and dropped error, a special case for the failing input, a retry, and a sleep each hide the failure and leave the cause.
- Fix the whole class of the failure. A bug reported for one input usually holds for its neighbours, such as the first and the last element, the empty value, the end of a month or a year, and the other time zone. Try those inputs as well.
- Search the project for the same mistake in sibling code, and name what you find in the report.
- Keep the fix small. A cleanup or a rewrite near the bug is another task.

## Prove the fix

- Run the command from the start again and see it pass, and then run the project's tests.
- Where it is cheap, undo the fix once and see the failure return, so you know the fix is the reason.
- Where tests are part of the task, turn the reproduction into a test that fails without the fix.
- Remove the prints, flags, and scripts that you added for the search.
- When the cause was not found, say so, and report what you ruled out. Do not present a guess as the cause.
