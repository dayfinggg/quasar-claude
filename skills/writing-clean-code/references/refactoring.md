# Refactoring and legacy code

These rules apply when the task restructures existing code or changes code that has no tests. Refactoring changes the structure of code and keeps its behaviour, in steps small enough that the code works after each one.

## Scope

- Refactor what the task names. For a bug fix or a feature in messy code, change the lines that the task needs and leave the mess that the task does not touch, because a diff that mixes a fix with a cleanup hides the fix from the reviewer.
- Tidy first only where the tidying makes the requested change easier and stays small, and keep it apart from the change in behaviour, in its own commit where the task includes commits.
- Do not mix a change in structure with a change in behaviour in one step. After a structural step the tests give the same results, and after a behavioural step exactly the intended results differ.

## Steps

- Run the tests before the first step, so a failure that was already there is known.
- Move in small steps, such as rename, extract, inline, or move, and run the tests after each. When a step breaks them, undo it and take a smaller one.
- Keep the code working throughout. A refactoring that leaves the code broken for the length of the task is a rewrite.
- Inline as readily as you extract. A function, a class, or a parameter that adds a name and no clarity goes back into its caller.

## Smells worth acting on

A smell is a hint to look closer, and each one below names the usual remedy.

- A name that needs a comment to explain it. Rename it.
- A long function whose parts need comment headers. Extract the parts that have a clear name.
- The same change made in several places. Bring the knowledge into one place.
- A function that uses the data of another module more than its own. Move it to the data.
- A group of values that always travel together. Make them one value.
- A boolean parameter that selects behaviour. Make two functions.
- A primitive that carries rules, such as a string for money or an identifier. Give it a type.
- The same null or special-case check at many callers. Put the special case into one object or one function.
- A module that changes for unrelated reasons. Split it by reason.
- One change that needs edits across many modules. Move the scattered parts together.
- A hook, a parameter, or a class with no present use. Remove it.
- A class that only delegates. Remove it and call the target.

## Code without tests

- Where the task includes tests, pin the present behaviour of the code you are about to change with tests that record what it does now, quirks included, before you change it.
- To get tangled code under test, make the smallest mechanical change that opens a seam, such as passing a dependency as a parameter or extracting an interface for a collaborator.
- Add new behaviour to untested code as a new function or class that is tested by itself, and call it from the old code with a one-line change.
- Where no test can be written, change as little as possible, check the behaviour by running the code on real inputs before and after, and say in the report that the check was manual.
- Treat odd behaviour in old code as possibly relied upon. Keep it unless the task says to change it.
