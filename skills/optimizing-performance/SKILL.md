---
name: optimizing-performance
description: Holds the method for making code or a service faster or lighter. Use before the first change of every task about speed, a slow script, page, query, or request, high load, a timeout, memory growth, or a benchmark, also when the slow part looks obvious, because a change made without a measurement often speeds up the wrong part or changes the result.
---

# Optimizing performance

The rules of this skill live in the files under `references/`, and this file only says which of them to read. Performance work is a series of measurements. A number shows that the thing is slow, a profile names the part that costs the time, one change is made there, and the same measurement shows what it gained while the result stays the same.

## Steps

1. Read `references/method.md` in full before the first change.
2. Check the task against every line below, and read the file of each line that fits, in full, before you measure that part.
   - `references/profilers.md` for a profile of code in Python, JavaScript, Go, Rust, Java, PHP, C, or C++, and for a benchmark of a function or a command
   - `references/servers.md` for a slow or loaded Linux server, a slow page or request of a running service, a slow query, and a load test
   - `references/memory.md` for memory that grows, a process killed for memory, and a leak
3. Measure the slow thing with a command, and save its output and its time.
4. Profile it, change the part the profile names, and measure again with the same command.
5. Compare the output with the saved one, and run the project's tests.
6. In the report give the time before and after, the way it was measured, and what changed.

Read each file whole with the Read tool, one file in each call, and send the calls of one step together. The code of this work also follows the skill `quasar:writing-clean-code`, so invoke that skill as well before the first edit.
