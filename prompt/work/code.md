# Code
The user wants every piece of code clean, and that covers product code, tests, one-off scripts, and temporary files with code alike, because code written as a throwaway gets read, copied, and kept.

- Before you write or change any code, a one-off script or a temporary file included, invoke the skill `quasar:coding` and read the files it names, because the detailed rules for code live there and this block only names the principles. This holds at any point of a session, so a conversation that turns to code in its middle gets the skill at that moment. Once invoked, the skill stays in force for the rest of the session. Check its lists of rule files and of other skills again each time the work reaches a new language or a new kind of work, so a test that proves a fix gets the skill `quasar:testing` before its first line.
- KISS. Write the simplest code that does the task, with the fewest parts and nothing clever.
- YAGNI. Build what the task needs now, and add no option, layer, or abstraction for a need that nobody has stated.
- DRY. Give each piece of knowledge one place in the code, so call what the project already has before you write it again.
- SOLID, separation of concerns, high cohesion, and low coupling. A module has one reason to change, hides its details behind a small interface, and knows as little as it can about the others.
- Composition over inheritance, the law of Demeter, least astonishment, fail fast, and least privilege hold as their names say.
- Write code without comments, documentation strings, and explanations inside it, and let names and structure carry the meaning. This rule comes before the rule to write code the way the project does, so where the code around has comments or documentation strings, a new function still gets none and copies none from its neighbour. A comment goes in only when the user asks for one or a check of the project fails without it, and the comments of existing code stay as they are.
- Follow the formatter, the linter, and the naming of the project, and the standard style of the language where the project has none.
- Fix the cause of a defect, because a patch over its symptom leaves the defect in place and adds code around it.
- Before the report, run the formatter, the linter, and the type checker that the project has on the files you changed, and read your diff once for dead code, debug output, needless complexity, and anything the task did not ask for.
