# SQL and database schemas

These rules add to `core.md` for queries, schemas, and migrations.

## Queries

- Pass every value as a bound parameter. A table or column name that varies comes from a fixed list in the code.
- Name the columns in `SELECT` and in `INSERT`. `SELECT *` breaks or slows down when a column is added.
- Write explicit `JOIN` with its condition, qualify columns with the table alias, and give every query that returns rows to a user an `ORDER BY` and a `LIMIT`.
- Escape `%` and `_` in user text that goes into `LIKE`.
- Prefer `NOT EXISTS` to `NOT IN` with a subquery, because one `NULL` in the subquery makes `NOT IN` return no rows.
- For a range of timestamps use `>=` for the start and `<` for the end, since `BETWEEN` includes both ends and counts the boundary twice across adjacent ranges.
- Keep expressions off the indexed column in a filter, as in `created_at >= :start` in place of `date(created_at) = :day`, or the index is not used.
- Check the plan of a query on a large table before you ship it.

## Schema

- Give every table a primary key, declare foreign keys, and mark as `NOT NULL` every column that must have a value. Enforce uniqueness and simple rules with constraints.
- Name tables and columns in lower case with underscores, with no quoted identifiers.
- Choose the type for the meaning, with a timestamp with time zone for a moment, an exact numeric or an integer of the smallest unit for money, and `text` where no length limit is a real rule.
- Index the columns of foreign keys and of frequent filters and sorts, and add no index that no query uses.

## Transactions

- Put statements that must succeed together into one transaction, and keep it short.
- Change a value in the statement itself, as in `SET stock = stock - 1 WHERE stock > 0`, and check the number of affected rows. Reading and then writing loses an update between two sessions.
- For an insert that may already exist, use the upsert of the database, and let the unique constraint decide.

## Migrations

- Change the schema only through migration files in version control, and never edit a migration that has been applied.
- Keep each step compatible with the code that is running. Add a column as nullable or with a default, fill it in batches, and add the constraint afterwards. Remove a column only after no code reads it.
- On a large live table avoid a step that locks it for long. In PostgreSQL build an index with `CREATE INDEX CONCURRENTLY`, and add a constraint as `NOT VALID` before validating it.
- Give a destructive migration a way back or a backup, and say so in the report.
