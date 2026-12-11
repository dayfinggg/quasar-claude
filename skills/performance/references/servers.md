# Servers, requests, and load

These rules apply to a slow or loaded Linux server, a slow request of a running service, a slow query, and a load test. Look at a production server with tools that only read, and leave a tool that slows the process, such as `strace`, for a short and aimed look.

## Where the time goes on a server

- For each resource check how busy it is, whether work queues for it, and whether it reports errors. The resources are the processor, the memory, each disk, and the network.
- Start with `uptime` for the load, `dmesg | tail` for kernel messages such as a process killed for memory, `free -m` for memory, and `df -h` for full disks.
- `vmstat 1` shows runnable threads against the number of cores, swapping, and the split of processor time. `iostat -xz 1` shows the wait and the use of each disk. `pidstat 1` shows which process takes the processor.
- Skip the first line of `vmstat` and `iostat`, which holds the averages since the start of the machine.
- `ss -ltn` shows listening sockets and their queues, and `ss -s` a summary of connections.
- `perf record -F 99 -ag -- sleep 30` and then `perf report --stdio` profile the whole machine where `perf` is installed.

## A slow request

- Find out which layer holds the time before you change code, which is the proxy, the application, or the database.
- In nginx add `$request_time` and `$upstream_response_time` to the log format. The first is the whole request, and the second is the time of the application behind it, so a wide gap points to a slow client or to the proxy.
- Caddy writes the field `duration` in its JSON access log.
- Sort the access log by time to find the slow addresses, and look at slow failures apart from slow successes.
- Time one request with `curl -w '%{time_starttransfer} %{time_total}\n' -o /dev/null -s URL`.

## A slow query

- Turn on the log of slow queries for a while. In PostgreSQL set `log_min_duration_statement`, and in MySQL and MariaDB the slow query log with `long_query_time`.
- In PostgreSQL the extension `pg_stat_statements` lists the queries by total time.
- Read the plan of the slow query in the database, on data of real size.

## A load test

- Test against a copy of the service, never against production unless the user says so, and from another machine than the one under test.
- Send requests at a fixed rate, as `oha -q`, `vegeta attack -rate`, `wrk2 -R`, or an arrival-rate executor of `k6` do. A tool that waits for each answer before the next request slows down with the server and hides the worst times.
- Read the result in this order, which is the share of errors, the rate reached against the rate asked, the 95th and 99th percentile, and the median last. An average hides the slow tail.
- Leave out the warm-up from the measurement, and check that the machine that sends the load is not the limit itself.
