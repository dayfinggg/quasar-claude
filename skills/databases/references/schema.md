# Schema design

These rules apply to a new table, column, key, or constraint. The schema is the last guard of the data, because application checks race with each other and old code, scripts, and manual fixes go around them.

## Keys and relations

- Give every table a primary key that never changes. Use a generated integer for a local key, and a time-ordered UUID such as UUIDv7 where rows are created on several machines. A random UUID scatters inserts across the index.
- When the data has a natural key, such as an email or an order number, keep the generated key and add a unique constraint on the natural one.
- Declare every relation as a foreign key, and decide what a delete of the parent does, which is to refuse, to cascade, or to set null. Say that choice in the statement.
- Index the column of a foreign key on the child side. PostgreSQL and SQLite do not create that index, and without it a delete of the parent scans the child table.
- Store a fact in one place. A value that can be derived from other columns is computed in the query, or it is a generated column.

## Rules as constraints

- Mark as `NOT NULL` every column that must have a value, and give a default only where a real default exists.
- Enforce uniqueness with a unique constraint. For text that people type, such as an email or a user name, decide whether case matters, and enforce the answer with a unique index on the lowered value or with a case-insensitive collation.
- State a fixed range or a fixed set of values as a `CHECK` constraint, and state the type as well where the engine stores any value in any column.
- Name constraints and indexes yourself, in the pattern the project uses, so a later migration can refer to them.

## Types

- Store a moment as a timestamp with time zone in UTC, a calendar date as a date, and a duration as a number with its unit in the column name.
- Store money as an integer of the smallest unit or as an exact decimal, with the currency in its own column when more than one occurs.
- Use the boolean type for a yes or no, and a status column with a fixed set of values for a state with more than two.
- Keep data in a JSON column only when its shape varies from row to row and no query filters on its fields. A field that queries filter or join on is a column.
- Use the same type for a foreign key and the key it points to.

## Before you finish

- Try one bad row against each constraint, which means a null, a duplicate, a value out of range, a wrong type, and a missing parent, and see each one refused.
- Read the schema back from the database, since the file and the database can differ.
