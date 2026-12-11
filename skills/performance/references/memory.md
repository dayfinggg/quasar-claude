# Memory

These rules apply to memory that grows, a process killed for memory, and a leak.

## Is it a leak

- Watch the memory of the process over time under steady work. Memory that rises and then stays level is a cache or a pool that filled, and memory that keeps rising is a leak.
- On Linux `dmesg` shows a process that the kernel killed for memory, and exit code 137 of a container means the same.
- In a runtime with a garbage collector, judge by the memory left after a collection, since the heap swings between collections.

## Find what grows

- Compare two snapshots, one after the warm-up and one after more work, and look at what grew between them. One snapshot shows what is large, and only the difference shows what leaks.
- Python. `tracemalloc` from the standard library compares two snapshots with `snapshot2.compare_to(snapshot1, 'lineno')`. `python -m memray run -o out.bin script.py` and then `python -m memray summary out.bin` trace every allocation, native ones included.
- Node.js. `node --heap-prof script.js` writes an allocation profile, and `node --heapsnapshot-signal=SIGUSR2 script.js` writes a heap snapshot when the process gets that signal. In a snapshot the retained size of an object is what its removal would free, and the retainers lead to what holds it.
- Go. Take two heap profiles from `/debug/pprof/heap`, and compare them with `go tool pprof -top -diff_base=heap1.prof heap2.prof`. `inuse_space` is the memory held now, and `alloc_space` is everything allocated so far.
- Java. `jcmd PID GC.heap_dump heap.hprof` writes a heap dump, which pauses the process, so take it on a copy or at a quiet time.

## The usual causes

- A collection that only grows, such as a cache without a size limit, a list of results, or a map keyed by request.
- A listener, a timer, or a callback that was registered and never removed.
- A whole file or result set read into memory where a stream would do.
- A reference kept by a closure or a global after the work is done.

## Fix and check

- Bound what grows, release what is registered, and stream what is large.
- Run the same work again for the same time, and compare the memory at the end with the run before the fix.
