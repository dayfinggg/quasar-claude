# Core rules

These rules hold for every change, in product code, tests, one-off scripts, and temporary files alike. A module here is any unit with an interface, such as a function, a class, a file, or a package. A boundary is a place where data enters the program from outside, such as a request, a file, an environment variable, or the reply of another service.

## Fit the project and stay DRY

- Write new code the way the code around it is written, with its naming, error style, layout, and libraries, because a file in two styles is harder to read than a file in the weaker style. The project's convention outranks these files, with two exceptions, which are the rule on comments below and a convention that is a defect, such as a query built from input.
- Before you write a function, search the project for one that already does the job and call it. Language models tend to write a new copy next to the old one, and each copy is one more place to fix. When the existing function needs a small change to serve the new caller, make that change and keep its tests passing.
- When you change existing code, keep the checks it makes on its input and the way it reports errors, unless the task is to change them. Code built later on top of a change fails more often when such a contract has drifted without notice.
- Use the standard library and the dependencies the project already has before you add a dependency or hand-write a parser, a date calculation, an escaping routine, or a cryptographic step.

## KISS and YAGNI

- Build for the requirement that is stated. A parameter, an option, a hook, or a layer for a need that nobody has stated costs reading time now and usually has the wrong shape when the need arrives.
- Leave two similar pieces of code as they are, and extract the shared part when the same logic appears a third time or when two copies must always change together. An abstraction made from two cases guesses at the third and is harder to undo than the duplication.
- Use plain data and functions first. Add a class when state has rules that must hold between calls, and add a module when its interface is simpler than what it hides.
- Leave no dead code, which means no unused parameter or import, no commented-out code, no leftover debug output, and no placeholder for work that the task asked for.

## Names

- A name says what the thing holds or does in the words of the domain, precisely enough that the reader does not open the definition. Names such as `data`, `info`, `item`, `manager`, `helper`, `util`, `process`, and `handle` say nothing, so name the content or the action.
- Put the unit and the kind into the name where the type does not carry it, as in `timeout_ms`, `price_cents`, and `created_at_utc`. A boolean reads as a statement, as in `is_active` or `has_access`.
- Keep one word for one concept across the change. When the code says `fetch` for a network read, the next network read is also `fetch`.
- A name is as long as its scope is wide, so a loop index can be `i` and an exported function needs its full meaning.

## Functions

- A function does one thing at one level of detail. An honest name with "and" in it, a boolean parameter that picks between two behaviours, and blocks under comment headers each show two functions in one.
- Length alone is no reason to split. Split when a part has a clear name and makes sense alone, and keep together what a reader must read together, because a chain of tiny functions that only make sense as a group hides the logic.
- Handle the edge cases first and return early, so the main path runs at the left margin without nesting.
- Separate computing from doing. Put the decisions into functions that take values and return values, and keep reads and writes of the outside world in a thin layer that calls them, because the first kind is tested with plain inputs and reasoned about alone.
- A function either returns information or changes state. A getter that also writes, or a function that changes its argument as a side effect, surprises the caller.
- Keep parameters few. Values that travel together become one value with a name, and a boolean flag becomes two functions or an enumeration.

## Data and state

- Check input once, at the boundary, and turn it there into a value whose type says it is valid. Inside the boundary trust that value, because a second check of the same thing in every layer is noise that hides the real one.
- Make a wrong state impossible to build where the language allows it, with an enumeration in place of free strings, one variant type in place of several optional fields that depend on each other, and required fields in place of defaults that mean "not set".
- Give a number with meaning a named constant that carries its unit, as in `MAX_PAGE_SIZE = 100`.
- Keep mutable state small and local. Prefer values that are not changed after they are built, and avoid module-level variables that functions change.
- Store money as an integer of the smallest unit or as a decimal type, since binary floating point cannot hold a tenth exactly. Store a moment in time in UTC with its zone attached.

## Comments

- Write code without comments and documentation strings. A good name, a small function, and a named constant say what a comment would say, and they do not go stale.
- Where code seems to need a comment, change the code until it does not, by renaming, by extracting a function with a telling name, or by naming a value.
- Add a comment or a documentation string only when the user asks for one or a check of the project fails without it. Leave the comments of existing code as they are, and keep the lines that tools read, such as a shebang, a lint or type-checker directive, and a license header that the project requires.

## Checklist for the diff

Read the diff once and fix each point that fails.

- Nothing in the diff repeats logic that the project already has.
- Every added function, class, parameter, and file is used by the task now.
- Each name tells a reader who has not seen the task what the thing is.
- No error is caught and dropped, and no value from outside is used before it is checked and bounded.
- No comment, documentation string, debug output, or dead code is added.
- The diff touches only what the task needs.
