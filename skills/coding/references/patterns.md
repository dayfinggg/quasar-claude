# Patterns

A pattern is a named solution to a problem that recurs, and it costs indirection. These rules say which pattern fits which problem and when plain code is better. Write the direct code first, and move to a pattern when the problem it solves is present in the code now.

## Problem and pattern

- Several interchangeable algorithms are chosen at run time. Pass a function, or use a map from a key to a function. A strategy interface with classes fits when each variant carries state or several methods.
- The same branch on a type or a status appears in several places. Give each case its own type with the behaviour in it, or a state object when the behaviour changes over a lifecycle. One branch in one place stays a branch.
- Construction is complex or varies. Use a factory function. For many optional parts use named arguments or an options value, and a builder only where the language has neither.
- An outside interface does not fit yours. Write an adapter, and wrap a third-party library that many places call in one narrow module of your own.
- Behaviour must go around a call, such as logging, caching, retrying, or checking access. Use a decorator or middleware, so the core function stays unaware.
- A subsystem is hard to use correctly. Put one facade function in front of it for the common use.
- Many parties must react to an event, and the source should not know them. Use events or an observer. The price is a control flow that no longer shows in the code, so inside one module call the function directly.
- Operations must be queued, logged, retried, or undone. Represent each one as a command value.
- A tree is processed uniformly. Use a composite, and for many operations over a fixed set of node types use pattern matching or a visitor.
- An algorithm has a fixed skeleton and varying steps. Pass the steps in as functions before you reach for a base class with abstract methods.
- Domain logic must not know the storage, or many places repeat the same queries. Use a repository with methods named for the domain. Where an object-relational mapper already plays that part, a second wrapper around it only forwards calls.
- Several writes must succeed or fail together. Use the transaction or unit of work that the data library offers.
- A collaborator is needed in many places. Create it once at startup and pass it in. A dependency injection container fits when the framework provides one or the wiring is large. A singleton that code reaches from anywhere is a global variable.
- Data crosses a boundary. Use a plain transfer value there, and keep one such type for each boundary.
- An absent value has an obvious neutral behaviour. Use an object that does nothing or an optional type in place of null checks at every caller.

## Signs that a pattern is not worth its cost

- An interface or an abstract class has one implementation and no test replaces it.
- A factory builds one type, or a builder sets two fields.
- A class only forwards every call to another class.
- A hook, an option, or a plugin point has no caller today.
- A name ends in `Manager`, `Helper`, `Processor`, `Handler`, `Base`, or `Impl` and says nothing more.
- Each layer has its own copy of the same data type and code that copies field by field.
- An event travels inside one module, or one event has one subscriber.
- A reader must open more than three files to follow one simple request.

Remove such structure from code you are writing. In code that the task does not touch, leave it.

## Signs that structure is missing

- The same branch on a type appears in a third place.
- One function reads input, applies rules, and formats output, and no part can be tested alone.
- The same block is pasted a third time.
- One small change in behaviour needs edits in many files, or one file changes for many unrelated reasons.
- The same group of primitive values travels together through many signatures, or a string stands for a concept with rules, such as an email address or an amount of money.

## Principles in one line each

- One reason to change. A module answers to one source of change.
- Open to extension. New behaviour of a kind that already varies arrives as new code, and the old branches stay unedited.
- Substitution. A subtype works wherever its base is expected.
- Small interfaces. A caller depends only on the methods it uses.
- Inverted dependency. Policy defines the interface, and detail implements it.

Each principle answers a pressure that must exist first. Applied to code that does not vary, it produces the structure listed above as not worth its cost.
