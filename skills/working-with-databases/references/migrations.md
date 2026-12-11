# Migrations

These rules apply to every change of a schema or of data that already exists. A migration runs once against data you did not write, so it is tried on a copy first and it leaves the database whole when it fails.

## The file

- Use the migration tool and the naming that the project has. Add a new file for each change, and leave a file that has been applied as it is.
- Put one logical change into one migration. Keep a change of schema and a rewrite of data in separate files where the tool allows it.
- Run the statements of a migration in one transaction where the engine supports that for schema changes, which PostgreSQL and SQLite do. MySQL and MariaDB commit each schema statement at once, so give them one statement in each file.
- Where the tool has a reverse step, write it. When a step cannot be reversed because it destroys data, say so in the file name or in the report.

## Existing data

- Before a migration that adds a rule, query the data for the rows that break it, such as nulls, duplicates, values out of range, and rows without a parent.
- When such rows exist, stop and tell the user which rows they are and how many. The user decides their fate, so do not invent values for them and do not delete them.
- Copy or back up the database before a migration that drops, rewrites, or constrains existing data, with the method in the engine's file.
- Run the migration on a copy of the real data first, and compare the row counts before and after.

## Code that is running

- Keep each step compatible with the code that runs during the rollout. Add the new column or table first, fill it in batches, switch the code, and remove the old one in a later release.
- A rename, a drop, a new `NOT NULL`, and a changed type each break running code that still uses the old shape.
- Fill a new column of a large table in batches outside the schema migration, so no single transaction locks the table.
- On a large live table use the lock-safe form of the statement from the engine's file.

## Applying it

- A migration file changes nothing until it is applied. Apply it to the development database with the project's command, and read the schema back.
- Apply it to a production database only when the task says so. In the report name each database that has the migration and each one that still needs the command.
- After the migration, run the project's tests and try one bad row against each new constraint.
