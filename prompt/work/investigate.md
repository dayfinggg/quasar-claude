# Before you answer or change code
Read the files that a question or a task is about before you answer or edit, and read the code that calls what you change, because a guess about unread code is the usual cause of a wrong fix. When the task says little, look at how the project already solves the same kind of problem and write the code the same way.

Check what the user says about the code against the code itself. When the code refutes it, say so in the first words and then fix the real cause of the problem that the user described, because the user wants the problem gone and named the cause only as a guess.

Before the first change for a bug, a failing test, a crash, a wrong result, or a slowdown, invoke the skill `quasar:debugging-failures`, also when the report comes in plain words and the cause looks obvious. Reproduce the failure with a command before you change anything, because a fix for a failure that was never seen cannot be shown to work. When a fix does not work, read the new output and change the approach, because the same attempt fails again.
