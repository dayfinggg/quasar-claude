# Redis

## Versions, licensing, and Valkey

Redis Open Source 8 bundles JSON, Search/vector query engine, Time Series, and Probabilistic types in one package under AGPLv3, RSALv2, and SSPLv1 (7.4 to 7.8 lacked AGPLv3; 7.2 and earlier used BSD-3-Clause). Minor series ship regularly (8.0 May 2025, 8.4 Nov 2025, 8.6 Feb 2026, 8.8 May 2026, 8.10 Jul 2026, 8.12 Nov 2026). Confirm `INFO server` first because Valkey is a separate fork and older servers lack Redis 8 commands. Redis 8.6.6 (Aug 2026) patched a TLS client-certificate authentication bypass (embedded NUL byte in Common Name), an ACL key-validation bypass in `SORT`/`GEORADIUS`/`XREAD`, and RDB/Vector Sets memory-corruption bugs, so 8.6 deployments require 8.6.6+ or a newer 8.x patch.

## Redis 8 commands replacing Lua and workarounds

| Since | Feature | Use it for |
| --- | --- | --- |
| 8.0 | `HGETEX`, `HSETEX`, `HGETDEL` | Hash reads/writes with per-field expiry or deletion |
| 8.4 | `SET key val IFEQ\|IFNE\|IFDEQ\|IFDNE expected`, `DELEX`, `DIGEST`, `MSETEX` | Atomic CAS, safe lock release without Lua, digest checks, multi-key TTL |
| 8.4 | `CLUSTER MIGRATION`, `XREADGROUP ... CLAIM` | Atomic slot migration; reclaiming stale stream entries while reading |
| 8.6 | `XADD ... IDMP` / `IDMPAUTO`, `HOTKEYS`, `volatile-lrm`/`allkeys-lrm` | Idempotent stream appends; CPU/network hot-key detection; LRM eviction |
| 8.8 | `INCREX`, `XNACK`, `Array` type | Atomic bounded rate-limit counter; explicit stream NACK; sparse indexed arrays |
| 8.10 | `BACKUP`, `HIMPORT` / compact hashes, `LMOVEM`/`BLMOVEM`, `SUNIONCARD`/`SDIFFCARD`, `XREAD`/`XREADGROUP` `MAXCOUNT`/`MAXSIZE` | Node-side MP-AOF backups; smaller hashes; bounded stream replies |
| 8.12 | `SEXPIRE`/`SPEXPIRE`/`STTL`, `BLESS`, `ZMOVE`/`BZMOVE`/`ZMOVEMEMBER`, Roaring bitmaps (`BITRANGEINTARRAY`), `SLOWLOG GET` CPU time, SQ8 HNSW quantization | Per-member set TTL; eviction protection; atomic sorted-set moves; compressed bitmaps |

Safe lock release (8.4+) and atomic bounded rate limiting (8.8+) without Lua:

```text
SET lock:invoice:42 3f2a9c1e NX PX 30000
DELEX lock:invoice:42 IFEQ 3f2a9c1e

INCREX rl:user:42 BYINT 1 LBOUND 0 UBOUND 100 EX 60 ENX
```

Without `SATURATE`, an out-of-bounds `INCREX` leaves the key and TTL untouched and replies `[current_value, 0]`. For stream idempotency, `IDMPAUTO` hashes payload content so use explicit `IDMP producer-id idempotent-id` when identical messages can validly repeat. Redis 8.6 warns against `IDMP`/`IDMPAUTO` with `appendonly yes` and `aof-use-rdb-preamble no`, and 8.12 fixed `IDMP` entry loss on AOF replay or lagging replicas.

## Operational, cluster, and locking traps

Durability is opt-in because default persistence can lose recent writes and eviction drops keys silently; require AOF `appendfsync everysec` (or `always`) with `maxmemory-policy noeviction` for durable state, or keep source-of-truth records in the primary database. Cluster multi-key commands and transactions require all keys in one hash slot, enforced with hash tags (`cart:{user42}:items`, `cart:{user42}:totals`).

Protect the single-threaded event loop by deleting large keys with `UNLINK` instead of `DEL`, iterating with `SCAN`/`HSCAN`/`SSCAN` instead of `KEYS`/`HGETALL`, adding TTL jitter, and guarding hot misses against stampedes. Treat a Redis lock strictly as a lease (paused holders can outlive TTL) backed by a database constraint or fencing token. Cap stream growth on `XADD` with `MAXLEN ~` or `MINID ~`, reserve Pub/Sub for ephemeral notifications, and scope application ACL users to minimal command categories and key patterns while blocking `FLUSHALL`, `CONFIG`, and `DEBUG`.

## Sources

- [What is new in Redis 8.12](https://redis.io/docs/latest/develop/whats-new/8-12/), [8.10](https://redis.io/docs/latest/develop/whats-new/8-10/), [8.8](https://redis.io/docs/latest/develop/whats-new/8-8/), [8.6](https://redis.io/docs/latest/develop/whats-new/8-6/), [8.4](https://redis.io/docs/latest/develop/whats-new/8-4/)
- [Redis Open Source 8.6 release notes](https://redis.io/docs/latest/operate/oss_and_stack/stack-with-enterprise/release-notes/redisce/redisos-8.6-release-notes/)
- [INCREX](https://redis.io/docs/latest/commands/increx/), [DELEX](https://redis.io/docs/latest/commands/delex/), [Redis licenses](https://redis.io/legal/licenses/)
