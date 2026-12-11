# README

A README is the first page a person opens. It answers what the project is, whether it fits their need, and how to run it, in that order.

## Sections, in order

- The name of the project as the only top heading, and one sentence that says what it does and for whom.
- Requirements, which are the runtime with its version, the operating system where it matters, and services the project needs.
- Installation, as the commands that the project supports, each in a code block.
- Usage, with the shortest real command or code that does the main job, and its output.
- The options, which are every flag, argument, environment variable, and configuration key with its default and its effect. Take the list from the code, so none is missing and none is invented.
- What the program returns and where it writes, such as exit codes, output files, and logs.
- How to run the tests and the checks, for a person who changes the code.
- The license, when the project has a license file.

## Rules

- Include only the sections that have content for this project, and add no section for the sake of a template.
- Keep the README to what a newcomer needs. Move long material into its own file under `docs/` and link to it.
- Link to files of the repository with relative paths.
- Show the real behaviour in an example, with real file names and real output, and with no claim about speed or quality that was not measured.
- When the README exists, change the part the task concerns and keep the rest, its order and its tone included.
