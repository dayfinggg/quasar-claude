# Profilers and benchmarks

Use the profiler of the language, and run one tool at a time, because two tools at once distort each other. Check that a tool is installed before you call it, and fall back to the one built into the runtime.

## Timing a command or a function

- Time a whole command with `hyperfine --warmup 3 'command'` where it is installed. It runs the command many times and prints the mean and the spread, and it compares two commands when given both.
- Without it, time several runs with the shell, and take the median.
- Time a function with the benchmark tool of the language, which is `python -m timeit`, `go test -bench=. -count=10` with `benchstat old.txt new.txt`, `cargo bench`, or JMH for Java.
- In a benchmark use the result of the measured code. A compiler removes work whose result nobody reads.

## Profiles by language

- Python. `python -m cProfile -s cumtime script.py` prints the functions by time with their callees. `py-spy record -o profile.svg -- python script.py` samples without changing the code, and `py-spy dump --pid PID` shows where a running process stands.
- Node.js. `node --cpu-prof script.js` writes a `.cpuprofile` file, which the developer tools of a browser open.
- Go. `go test -bench=. -cpuprofile=cpu.prof` and then `go tool pprof -top cpu.prof` list the functions by time. A running service gives a profile at `/debug/pprof/profile` when `net/http/pprof` is imported.
- Rust. `cargo flamegraph` draws a flame graph of a release build.
- Java. `jcmd PID JFR.start duration=30s filename=out.jfr` records with the built-in recorder, and async-profiler draws a flame graph with `asprof -d 30 -f out.html PID`.
- PHP. `php -d xdebug.mode=profile -d xdebug.output_dir=/tmp script.php` writes a cachegrind file. SPX and Excimer are profilers that suit a running site.
- C and C++. `perf record -F 99 -g -- ./program` and then `perf report --stdio` on Linux.

## Reading a profile

- Sort by the time including callees to find the call that starts the cost, and by the time of the function alone to find the code that burns it.
- In a flame graph the width of a frame is its share of the samples, and the order from left to right means nothing. Look for the widest frames at the top.
- A count of calls far above what the input explains points to repeated work.
- A profile of a tiny input shows the start-up of the program. Profile an input large enough that the run takes seconds.
