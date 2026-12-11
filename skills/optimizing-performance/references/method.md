# Method

These rules hold for every task about speed or resource use.

## Before any change

- Write down what is slow, how slow it is, and how fast it must be, with the input and the machine. Without a target the work has no end.
- Measure before you read the code for suspects. Run the slow command on the real input, or on input of the same size, and note the time.
- Save the output of that run. A faster program with another result is a broken program, so the saved output is the check for every later change.
- Take the time more than once. One run carries the noise of the machine, so run it three times or more and use the median, and run it once before that to warm the caches.

## Find the part that costs

- Profile the run, and read which function or query holds the most time. The slow part is often not the one that looks slow in the code.
- Work out what share of the whole time the part takes. A part that takes a tenth of the time gives a tenth at most, however fast it becomes.
- Look for the growth first. Work that grows with the square of the input, a query for each row, and the same value computed again in a loop cost more than any detail of syntax.
- On a server ask where the time goes before you open the code, which is the processor, the memory, the disk, the network, or a wait for another service.

## Change one thing

- Change the one part the profile named, and measure again with the same command and the same input.
- Keep a change that the measurement confirms, and undo one that it does not. A change that gives nothing still costs reading time later.
- Keep the behaviour. Check the order of results, the rounding, the handling of duplicates, and the error cases, since a faster data structure often differs in exactly these.
- Prefer the plain fix, in this order. Do less work, do it once, do it in one batch, and only then do it in parallel or behind a cache.
- A cache needs a key, a lifetime, a size limit, and a way to drop stale entries before it goes in. Parallel work helps only where the parts do not wait on one lock, one disk, or one connection.
- Stop when the target is met.

## Report

- State the time before and the time after, measured the same way, and name the command.
- Report only numbers that you measured in this session. Do not state an expected speedup as a result.
- Say what was not measured, such as memory, another input size, or the production machine.
