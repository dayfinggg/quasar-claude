# Queries, indexes, and plans

These rules apply to a slow query, a new index, and a list that is read in pages. Tune from a measurement on data of real size, because a plan on ten rows says nothing about a plan on a million.

## Measure first

- Get the plan of the query from the engine before you change anything, and note the time it takes. After the change get the plan and the time again, and state both pairs in the report.
- In the plan look for a scan of a whole large table, a sort or a temporary table for an `ORDER BY`, and a row estimate far from the real count.
- A row estimate far from the real count means stale statistics. Refresh them with the engine's `ANALYZE` after a bulk load and after a new index, since the planner chooses by them.

## Shape of the query

- Keep the indexed column bare in the filter. A function or arithmetic on the column, such as a date formatted to text, turns the index off, so compare the column itself with a start and an end.
- Filter a period as a half-open range, with `>=` for its start and `<` for the start of the next period. An end value such as the last day or `23:59:59` drops the rows after it.
- Compare a column with a value of its own type, because an implicit cast of the column also turns the index off.
- A `LIKE` pattern uses an index only when it has no wildcard at its start. Search inside text with the full-text or trigram index of the engine.
- Fetch related rows with a join or with one query for the whole batch. A query for each row of a result multiplies the round trips.
- Test for existence with `EXISTS`, and do not count rows to learn whether one exists.

## Indexes

- Build an index for a query that exists. Put the columns compared with `=` first, and after them the one column of the range or the sort.
- One index on several columns also serves the queries that filter on its leading columns, so do not add a second index for those.
- When a hot query reads few columns, add them to the index so the query is answered from the index alone.
- Index only the rows a query asks for with a partial index, and index an expression when the filter must use it.
- Every index slows each write and takes space. Remove an index that no plan uses.

## Lists in pages

- Give the `ORDER BY` of a paged list a unique last column, such as the primary key, or rows move between pages.
- Page a list that can grow by continuing after the last row seen, as in `WHERE (created_at, id) < (:last_created_at, :last_id)`. A large `OFFSET` reads and discards every skipped row.

## Writes

- Change many rows in batches of a few thousand, each in its own short transaction, so other writers are not blocked for the length of the whole job.
- Before an `UPDATE` or a `DELETE` on real data, run its `WHERE` as a `SELECT COUNT(*)` and compare the count with what you expect.
