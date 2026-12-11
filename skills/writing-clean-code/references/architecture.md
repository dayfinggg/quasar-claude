# Architecture

These rules apply when a task starts a project or a service, or decides where code and data live and how the parts talk to each other. Every choice here trades one quality for another, so name what the system needs most and choose for that.

## Start small

- Name the two or three qualities that this system must have, taken from its stated requirements, such as response time, availability, ease of change, security, or cost. Design for those and accept the plain default for the rest, because a design that maximizes every quality at once serves none.
- Start with one deployable unit that has clear modules inside. Split a part into its own service only for a stated need, which is independent scaling, release by a separate team, a different runtime, or isolation of a fault. A split pays for itself in network failures, partial outages, weaker consistency, and operations.
- Match the structure to the size. A script or a small tool needs functions and one or two modules. Layers, ports, and adapters earn their place when the rules are rich and the outside parts are several.
- Prefer a decision that is cheap to reverse, and put off one that is expensive to reverse until the requirement is known. Keeping the storage or the vendor behind one module makes that decision reversible at low cost.

## Where code lives

- Follow the standard layout of the framework in use. Where the choice is free, group code by feature or domain concept, so one change touches one folder.
- Keep three kinds of code apart. The domain rules know nothing of delivery or storage. The application code runs one use case by calling the rules and the outside. The edge code translates requests, rows, and messages.
- Simple logic stays simple. A procedure for each use case with direct data access fits create, read, update, delete work. Move the rules into domain objects when they branch and depend on each other, and add a mapping layer between objects and tables when the two shapes diverge.
- Name things in the language of the domain experts, and use one name for one concept in code, schema, and interface.
- Where two parts of a system mean different things by the same word, give each its own model and translate at the line between them. Wrap a foreign or legacy system in a translation layer, so its model does not spread through yours.
- Group the objects that must stay consistent together, change them in one transaction through one entry point, and refer to other groups by identifier.

## Data

- Each piece of data has one owner. Other parts ask the owner or keep a copy that can be rebuilt from it, such as a cache, a search index, or a report table.
- Change a schema in steps that the running code survives. First add the new shape, then move the data and the readers, and last remove the old shape.
- Let the database enforce what must always hold, with unique constraints, foreign keys, and not-null columns, because a check in application code loses a race between two requests.

## Between parts

- Call directly when the caller needs the answer now. Send a message through a queue when the work may lag, must survive the receiver being down, or goes to many receivers.
- Queues deliver a message at least once, so a receiver gets duplicates and must give the same result for the same message twice.
- Do not write to two stores and hope both succeed. Write to one, and derive the other from it, for example with a table of outgoing messages written in the same transaction.
- A list interface has pagination, a changing interface has a version, a retried write accepts an idempotency key, and errors have one format.

## Running in production

- Configuration that differs between deployments comes from the environment, and no credential sits in the code.
- A process keeps no state that the next request needs. Sessions, files, and jobs live in a database, a cache, or a queue, so a second instance can be added and any instance can be stopped.
- A process starts fast, stops cleanly on a termination signal after it finishes the work in hand, and writes its logs as a stream to standard output.
- Declare every dependency with its version in the project's manifest, and keep development close to production in services and versions.
