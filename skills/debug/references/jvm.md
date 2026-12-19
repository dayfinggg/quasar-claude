# JVM diagnostics

Baseline releases: JDK 25 LTS and JDK 27; async-profiler 4.6. Run `java -version` and check Gradle/Maven toolchain configs because build tools often use a different JDK than `PATH`.

## jcmd over jstack

Prefer `jcmd` over `jstack` (unsupported and omits virtual threads) ([jcmd man](https://docs.oracle.com/en/java/javase/27/docs/specs/man/jcmd.html)):

```sh
jcmd
jcmd <pid> Thread.print -l
jcmd <pid> Thread.dump_to_file -format=json threads.json
jcmd <pid> GC.class_histogram
jcmd <pid> GC.heap_dump -gz=1 heap.hprof.gz
jcmd <pid> VM.native_memory summary
jcmd <pid> VM.info
```

`Thread.print -l` reports Java deadlocks; `Thread.dump_to_file -format=json` includes unmounted virtual threads. `VM.native_memory summary` needs `-XX:NativeMemoryTracking=summary`. JDK 27 adds `VM.security_properties` and open file descriptor counts in `VM.info` and `hs_err_pid`.

## Java Flight Recorder (JFR)

```sh
java -XX:StartFlightRecording:duration=60s,filename=rec.jfr,settings=profile -jar app.jar
jcmd <pid> JFR.start name=probe settings=profile
jcmd <pid> JFR.dump name=probe filename=rec.jfr
jfr summary rec.jfr
jfr --help view
jfr view all-views rec.jfr
jfr print --json --events jdk.JavaMonitorEnter --stack-depth 20 rec.jfr
```

List views with `jfr --help view` on the target JDK; recover crashed recordings via `jfr assemble` ([jfr man](https://docs.oracle.com/en/java/javase/27/docs/specs/man/jfr.html)).

JDK 25+ additions ([JFR in JDK 25](https://egahlin.github.io/2025/05/31/whats-new-in-jdk-25.html)): experimental Linux `SIGPROF` CPU-time sampling (`jdk.CPUTimeSample`, covering native/FFM code unlike `jdk.ExecutionSample`) and zero-code `method-timing` with `report-on-exit`:

```sh
java -XX:StartFlightRecording:jdk.CPUTimeSample#enabled=true,filename=cpu.jfr -jar app.jar
jfr view cpu-time-hot-methods cpu.jfr
java '-XX:StartFlightRecording:method-timing=com.example.Service::process,report-on-exit=method-timing' -jar app.jar
```

JDK 27+ adds JFR secret redaction filters (`-XX:FlightRecorderOptions='redact-key=...,redact-argument=...'`) for env vars, properties, and CLI flags ([java man](https://docs.oracle.com/en/java/javase/27/docs/specs/man/java.html)).

## async-profiler 4.6

Avoids safepoint bias on Linux and macOS ([options](https://github.com/async-profiler/async-profiler/blob/master/docs/ProfilerOptions.md), [converter](https://github.com/async-profiler/async-profiler/blob/master/docs/ConverterUsage.md)):

```sh
asprof -d 30 -e cpu -o flat=30 <pid>
asprof -d 30 -e wall -t -o flat=30 <pid>
asprof -d 30 -e alloc -o collapsed -f alloc.txt <pid>
asprof -d 30 -e lock -o flat=20 <pid>
asprof -d 30 --nativemem 2m -f native.jfr <pid>
jfrconv --nativemem --leak native.jfr leaks.html
jfrconv --cpu --diff baseline.jfr after.jfr diff.html
```

`-o flat=N` prints readable text directly. Version 4.4+ adds `jfrconv --diff` and `--memlimit`; 4.6 removes the embedded HTTP server and switches wall-clock filtering to thread names (`ithread`/`xthread`).

## Heap dumps, virtual threads, and Kotlin coroutines

`-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=./dumps` covers Java heap OOMs only, not native threads, metaspace, or direct buffers. Diff `GC.class_histogram` snapshots, then run headless Eclipse MAT (`-Xmx` in `MemoryAnalyzer.ini` > heap size):

```sh
ParseHeapDump.sh heap.hprof org.eclipse.mat.api:suspects
```

On JDK 24+, virtual threads pin to carriers only in native methods or foreign functions (not `synchronized`); check `jdk.VirtualThreadPinned` JFR events and JSON thread dumps ([virtual threads](https://docs.oracle.com/en/java/javase/27/core/virtual-threads.html)).

`jcmd` omits suspended Kotlin coroutines; enable `-Dkotlinx.coroutines.debug` and use `DebugProbes.install()` / `DebugProbes.dumpCoroutines()` from `kotlinx-coroutines-debug` ([coroutines](https://kotlinlang.org/docs/coroutines-debugging.html)).

## Non-interactive jdb and build tools

JDWP defaults to `suspend=y` (and Gradle `--debug-jvm` suspends on port 5005), hanging headless runs. Pass `suspend=n`, bind to `127.0.0.1` (exposed JDWP enables RCE), and pipe commands to `jdb`:

```sh
java -agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=127.0.0.1:5005 -jar app.jar
printf 'stop at com.example.Service:42\ncont\nwhere\nlocals\ncont\n' | jdb -attach 127.0.0.1:5005
```

| Task | Gradle | Maven |
| --- | --- | --- |
| One test | `./gradlew test --tests 'com.example.ServiceTest.empty*'` | `mvn test -Dtest='ServiceTest#empty'` |
| Force rerun | `--rerun` or `cleanTest test` | Default |
| Fail fast | `--fail-fast` | `-Dsurefire.skipAfterFailureCount=1` |
| Console output | `--info` | `-Dsurefire.useFile=false` |
| Classpath conflict | `./gradlew dependencyInsight --dependency <lib> --configuration testRuntimeClasspath` | `mvn dependency:tree -Dverbose -Dincludes=<group>` |
