# MongoDB

## Versions and release model

MongoDB 9.0 is the current major release; majors are supported for five years. Minor releases ship automatically to Atlas clusters on auto-upgrades, while self-managed deployments and manual-upgrade Atlas clusters receive the major release plus an annual `x.5` Feature Update. Raising `setFeatureCompatibilityVersion` is irreversible for downgrades.

## Key changes in 9.0 and 8.3

| Version | Change | Consequence |
| --- | --- | --- |
| 9.0 | `validationLevel: "constraint"` | Enforces rules on all inserts and updates and verifies every existing document; requires `validationAction` `error` or `errorAndLog`, forbids bypass, and requires downgrading to `strict` before modifying rules |
| 9.0 | `maxConcurrentMultiDocumentTransactions` (default 10000) | Exceeding open multi-document transactions fails with `TooManyOpenTransactions`; fix leaked sessions and handle with backoff |
| 9.0 | `internalQueryMaxMemoryUsageBytesPerOperation` (1 GB or 20% of process RAM, whichever is greater) | Large sorts and groups need supporting indexes or narrower `$match` |
| 9.0 | Server validates all ingested BSON by default (`net.wireObjectCheck` deprecated) | Malformed BSON from old drivers fails immediately |
| 9.0 | Queryable Encryption prefix, suffix, and substring queries GA | Searchable encrypted strings without external HMACs |
| 9.0 | Per-command query settings combine with cluster `setQuerySettings` | Cap runaway query shapes (`maxTimeMS`) without code deploys |
| 8.3 | `removeShard` deprecated | Use `startShardDraining`, `stopShardDraining`, `shardDrainingStatus`, and `commitShardRemoval` |

## Modeling and schema validation

Embed bounded child data read and updated with its parent (single-document operations are atomic); reference unbounded, shared, or independently updated sets to stay well under the 16 MB document limit and avoid rewriting growing arrays on every update. Use the bucket pattern or time series collections for high-volume measurements. Store timestamps as BSON `date` and money as integer minor units or `Decimal128`, never floating-point doubles.

Attach a `$jsonSchema` validator to owned collections. On existing collections, roll out with `validationLevel: "moderate"`, backfill invalid documents, switch to `strict`, and on MongoDB 9.0+ promote to `constraint` once every document complies.

## ESR indexing, queries, and atomic writes

Order compound index keys as Equality, Sort, then Range so the index filters and returns ordered documents without an in-memory `SORT` stage:

```javascript
db.orders.createIndex({ customerId: 1, status: 1, createdAt: -1 });
```

Check `explain("executionStats")` so `totalKeysExamined` and `totalDocsExamined` stay near `nReturned`. Place index-backed `$match` and `$sort` stages at the start of aggregation pipelines before `$unwind`, `$group`, or `$lookup`, index foreign `$lookup` fields, project only required fields, and paginate by range on an indexed unique key (`_id` or `(createdAt, _id)`) instead of `skip`.

Prefer single-document atomic conditional updates over multi-document transactions when possible (`matchedCount === 0` detects concurrent state changes):

```javascript
db.inventory.updateOne(
  { _id: sku, available: { $gte: quantity } },
  { $inc: { available: -quantity, reserved: quantity } }
);
```

## Transactions and write safety

Frequent multi-document transactions usually signal under-embedding. When required, keep them short, run them through the driver's `withTransaction` helper so `TransientTransactionError` and `UnknownTransactionCommitResult` retry automatically, and keep external calls outside. Use `writeConcern: "majority"` for durable writes and `readConcern: "majority"` or causal sessions when reads must observe prior acknowledged writes.

## Sources

- [MongoDB 9.0 release notes](https://www.mongodb.com/docs/manual/release-notes/9.0/)
- [MongoDB 8.3 release notes](https://www.mongodb.com/docs/manual/release-notes/8.3/)
- [MongoDB versions](https://www.mongodb.com/docs/mongodb-versions/)
- [Specify validation level](https://www.mongodb.com/docs/manual/core/schema-validation/specify-validation-level/)
