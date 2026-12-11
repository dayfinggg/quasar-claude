---
name: working-with-databases
description: Holds the rules for work with a database that runs on the user's own machine or server. Use before the first step of every task that designs or changes a schema, writes a migration, writes or speeds up a query, adds an index, or configures, backs up, or restores a database, in SQLite, PostgreSQL, MySQL, MariaDB, Redis, or Valkey, also for one table or one query, because the traps of each engine are stated nowhere else in the session.
---

# Working with databases

The rules of this skill live in the files under `references/`, and this file only says which of them to read. A database outlives the code that uses it. So the schema holds every rule the data must obey, and each change of it is a migration that was tried on a copy first. A backup counts once a restore from it has worked. Everything here runs locally or on the user's own server, so choose no hosted database service unless the user names one.

## Steps

1. Find the engine and its version, the way the project connects to it, and the way it migrates, in the project's files and with a version query, before you decide anything.
2. Read the file of the engine in full before the first statement.
   - `references/sqlite.md` for SQLite
   - `references/postgresql.md` for PostgreSQL
   - `references/mysql.md` for MySQL and MariaDB
   - `references/redis.md` for Redis and Valkey
3. Check the task against every line below, and read the file of each line that fits, in full, before you write that part.
   - `references/schema.md` for a new table, column, key, or constraint
   - `references/queries.md` for a slow query, an index, a query plan, or a list that is read in pages
   - `references/migrations.md` for every change to a schema or to data that already exists
   - `references/operations.md` for a backup, a restore, accounts and network access, a database in a container, or an upgrade
4. Look at the real database before you change it, which means its schema, its row counts, and the rows that would break the new rule.
5. Do the work by the rules you read.
6. Check the result against a database, with the migration run on a copy of the data, the plan read again for a tuned query, and a bad row tried against each new constraint.

Read each file whole with the Read tool, one file in each call, and send the calls of one step together. The code of this work also follows the skill `quasar:writing-clean-code`, so invoke that skill as well before the first edit.
