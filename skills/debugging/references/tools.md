# Tools

Use the smallest tool that shows the state you need. A print of the suspect values is often enough, and a debugger pays off when the state is deep or the path is unknown. A session of an agent cannot type into a prompt, so give a debugger its commands on the command line.

## Debuggers and runtime checks

- Python. Run `python -m pdb -c "b file.py:42" -c continue -c "p value" -c quit script.py`, or call `breakpoint()` in the code. `python -X faulthandler` prints the stack of a hang or a crash, and `python -X dev` turns on extra checks.
- Node. `node inspect script.js` is the command-line debugger, and `node --inspect-brk` opens a debugging port, which must stay bound to `127.0.0.1`.
- Go. Run `dlv test ./pkg -- -test.run TestName`, and run tests with `go test -race` to catch a data race.
- Rust. Set `RUST_BACKTRACE=1` for a stack trace of a panic.
- C and C++. Run `gdb -batch -ex run -ex bt --args ./program arg` for a stack trace, and build with `-fsanitize=address,undefined` to stop at the first bad memory access.

## History

- When something worked before, find the commit that broke it. Run `git bisect start <bad> <good>`, then `git bisect run <command>`, where the command exits with 0 for good, with 125 for a commit that cannot be tested, and with another code up to 127 for bad. End with `git bisect reset`.
- `git log -S'text'` finds the commits that added or removed a string, and `git blame -L start,end file` shows who last changed the lines.

## Logs and the system

- Read a log around the first error, with its time stamps, and follow one request by its identifier.
- Raise the log level of the one component you suspect, and take it back afterwards.
- On Linux look at the system when the code looks right. `strace -f -e trace=file,network` shows the calls a process makes, `ss -ltnp` the listening ports, `df -h` and `free -m` the full disk and memory, and `dmesg` a process killed for memory.
- For a container read `docker logs`, `docker inspect`, and the exit code. Code 137 means the process was killed, often for memory.
- For a failed request repeat it with `curl -v` and read the status, the headers, and the body.

## Speed

- Profile before you change anything for speed, and fix the part the profile names. Use `python -m cProfile -s cumtime`, `node --cpu-prof`, `go test -cpuprofile`, or `perf` on Linux.
- For a slow query read its plan in the database.
- State the time before and after the change, measured the same way.

## Code you do not own

- When the fault sits in a library, check the version in use, its changelog, and its issue tracker before you write a workaround.
- Reduce the case to a few lines that use only the library, which shows whether the fault is yours.
