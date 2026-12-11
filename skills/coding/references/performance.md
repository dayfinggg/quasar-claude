# Performance and scaling

These rules apply to code that loops over data that can grow, queries a database, caches, runs work concurrently, or must serve more load. Clear and correct code comes first, and tuning follows a measurement. The shape of the algorithm and of the input and output is part of the design, so get that shape right from the start.

## Shape before tuning

- Ask what grows, which may be rows, users, file size, or request rate, and write for the size it will reach. A loop inside a loop over data that grows is a defect that waits.
- Choose the data structure by the operation. Membership and lookup by key need a set or a map, so do not scan a list inside a loop.
- Round trips cost more than computation. Do not run a query or a remote call inside a loop over rows. Fetch the related data in one batch with a join, an `IN` list, or a bulk interface.
- Let the database filter, sort, aggregate, and paginate. Loading a table into memory to do that in application code fails when the table grows.
- Select the columns you use, and stream a large file or result set in pieces, so memory use stays flat as the data grows.
- Paginate every list that can grow, with a maximum page size. For deep pages continue from the last seen key, since a large offset makes the database read and discard every skipped row.
- Tune only after a profile or a benchmark names the slow part, and state the numbers measured before and after.

## Database

- An index serves a query when it covers the columns that the query filters, joins, and sorts by. Check the plan of a slow query, and remember that each index slows every write.
- Change a value in one statement, as in `UPDATE ... SET n = n + 1`. Reading a value, changing it in code, and writing it back loses updates between two requests, unless a row lock or a version column guards it.
- Enforce uniqueness with a constraint. A check followed by an insert lets two requests both pass the check.
- Keep a transaction short, and make no remote call inside it, because it holds locks while the call waits.

## Caching

- Add a cache last, for data that a measurement shows is hot, expensive to produce, and safe to serve slightly stale.
- Decide the key, the lifetime, the invalidation, and the maximum size before you write it. A cache without those is a memory leak that serves wrong data.
- Guard a hot key against many callers rebuilding it at once when it expires.

## Concurrency

- Prefer immutable values and message passing. Where state is shared and mutable, guard it with one mechanism, hold a lock for a short time, take several locks in a fixed order, and make no remote call while holding one.
- In an event loop, keep blocking and long computation off the loop thread, and move them to a worker.
- Run independent input and output concurrently with a limit, through a pool or a semaphore. An unbounded fan-out moves the overload to the service you call.
- Create a client or a connection pool once and reuse it. A new client for each request pays the connection setup each time and exhausts sockets.

## Growing beyond one machine

- Keep request handlers free of local state, so instances can be added behind a load balancer.
- Move slow work off the request path into a background job, and return at once with a way to see the result.
- Make an operation safe to repeat, because retries and queues deliver it more than once.
- A read replica lags behind the primary. Read from the primary when a user must see their own write.
- When data is split across machines by a key, choose a key that spreads the load evenly, and expect a query across partitions to be slow.
- Do not order events from different machines by wall-clock time, since clocks differ. Use a sequence from one source.
- Do not rely on a lock with a timeout alone for correctness across machines. Pass a token that only grows, and let the storage refuse a writer with an old one.
- Treat a search index, a cache, and a report table as derived data that can be rebuilt from the source.
