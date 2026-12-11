# Redis and Valkey

Redis and Valkey keep all data in memory and run commands on one thread, so one slow command stops every client. Valkey is the open fork and takes the same commands and configuration. Decide first whether the server is a cache, whose data may vanish, or a store, whose data must survive a restart.

## Memory and persistence

- For a cache, set `maxmemory` and the policy `allkeys-lru` or `allkeys-lfu`, and give every key a lifetime with `EX` or `EXPIRE`.
- For a store, set the policy `noeviction`, turn on the append-only file with `appendonly yes` and `appendfsync everysec`, and keep the snapshots as well. Copy the snapshot file off the machine on a schedule.
- Keep relational data in a relational database. A key-value server has no joins and no queries across fields.

## Keys and commands

- Name keys by a pattern, as in `user:1000:profile`, with the kind of object first.
- Do not run `KEYS` in application code, because it walks every key while all clients wait. Walk the keys with `SCAN` and a cursor.
- Commands that return a whole large collection also stop the server, such as `HGETALL`, `SMEMBERS`, and `LRANGE 0 -1`. Read a large collection in parts with `HSCAN`, `SSCAN`, or a range.
- Send many commands in one pipeline, and reuse the connections of a pool.

## Several steps as one

- One command is atomic. Change a counter with `INCR`, and take a key only when it is free with `SET key value NX PX 30000`.
- Run several commands as one unit with `MULTI` and `EXEC`, or with a script, which the server runs without interruption.
- Release a lock only when its value is still yours, by a script that compares and deletes.
- Publish and subscribe drops a message when no subscriber listens. Use a stream with a consumer group when each message must be handled.

## Access

- Bind the server to localhost or a private address, leave protected mode on, and require a password or an access control user. An open port lets anyone read and erase the data.
- Deny `FLUSHALL` and `CONFIG` to the application account in its access control rules.
