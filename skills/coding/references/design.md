# Modules and boundaries

These rules shape a function signature, a class, a module, or a package. A good module lets its callers forget how it works, and the cost of a design is how much a reader must hold in mind and how many places one change touches.

## Depth

- Make a module deep, which means its interface is much simpler than what it hides. A wrapper that only forwards a call, a class with one short method, and a layer that renames arguments add a name to learn and hide nothing.
- Let each design decision live in one module, such as a file format, a storage layout, a protocol, or an algorithm. When one decision changes and several modules need an edit, the decision has leaked.
- Split by what must be hidden, and do not split by the order in which things happen. A reader, a parser, and a writer that all know the same format share one secret between three modules.
- Design the interface for the common call. The usual case needs no options, and the rare case may cost more words.
- Where a sensible behaviour exists, define the special case out of the interface. Deleting something that is absent can succeed, and an empty input can yield an empty result, so the caller has no branch to write.

## Interfaces

- Export the least that callers need. Every exported name is a promise, and callers come to depend on any behaviour they can observe.
- Keep the types of a dependency out of your signatures. A function that returns the row object of a driver or the response object of an HTTP library ties every caller to that library.
- Take the most general type that the function uses and return the most specific one it produces.
- Change a public interface in a compatible way, or change every caller in the same change.

## Cohesion and coupling

- Put together the code that changes for the same reason, and separate the code that changes for different reasons or for different people. A class that serves the report format and the pricing rule changes twice as often and breaks one while it serves the other.
- When a module mostly reads the fields of another to compute something, move the computation to the module that owns the data.
- Talk to direct collaborators. A chain such as `order.customer.address.city` ties the caller to the whole structure, so ask the nearest object for what you need.
- Keep the dependency graph free of cycles. Two modules that import each other are one module with two names.

## Direction of dependencies

- Dependencies point from detail toward policy. The business rules import no web framework, database driver, or HTTP client, and the code at the edge translates between the outside format and the values the rules use.
- Pass a collaborator in through a parameter or a constructor. A function that reaches for a global, a singleton, the environment, or the clock hides an input, and the hidden input cannot be replaced in a test.
- Depend on an interface when two implementations exist now or when the dependency crosses a process boundary that a test must replace. With one implementation and no such boundary, depend on the concrete thing, because the interface is one more file to keep in step.
- Let the consumer define the interface it needs, and keep it as small as that use.

## Inheritance

- Compose before you inherit. Inherit only where the subclass can stand in for the base everywhere and keeps every promise of the base, and reuse code through a field that holds the helper.
- Keep hierarchies shallow. A third level usually means that a variation belongs in a value or a strategy.
