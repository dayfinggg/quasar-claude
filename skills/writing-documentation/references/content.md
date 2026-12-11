# Content

These rules hold for every document.

## Only what is true here

- Take every flag, option, command, path, environment variable, default, and version from the project's code and configuration. Read the argument parser, the configuration loader, and the scripts. A name that seems usual for such a tool is a guess.
- Write an install step only for a way of installing that the project has. Without a package manifest there is no package to install, and without a license file there is no license to name.
- Run each command and each code example before it goes in, and paste what it printed. An example that was never run tends to fail for the reader.
- Leave out a section that has nothing true to say. Badges, a roadmap, a list of contributors, and a section on support are invented unless the project has them.
- When the code and the text you write or update disagree, the code is right, so write what the code does.

## One reader, one purpose

- Decide who reads the page and what they come to do. A person who runs the tool, a person who changes its code, and a person who operates it on a server each need another page.
- Lead with what the reader needs first, which is what the thing is and how to make it do its main job.
- State what the reader must have before the first step, such as the version of the runtime, the operating system, the access, and the accounts.
- Say why a step or a setting exists where the reason is not obvious. The reader can then judge a case the page did not foresee.

## Wording

- Write in the language of the project's existing documents, and in the words its code uses for its things.
- Address the reader directly, in the present tense, and give instructions as commands.
- Put the condition before the instruction, as in "to overwrite an existing file, add `--force`".
- Keep one name for one thing through the page.
- Start with the substance. An opening that praises the project or announces what the page will cover tells the reader nothing.
- Write a value that the reader must replace in upper case with a telling name, such as `SERVER_NAME`, and say what goes there.
- Show a command and its output in a code block, with nothing left out by three dots.

## Keeping it true

- Keep documentation in the repository beside the code, in plain text, and change it in the same commit as the behaviour it describes.
- After a change of a flag, a path, a default, or a command, search the documents for the old name and correct each place.
- Correct an instruction file for agents, such as `AGENTS.md` or `CLAUDE.md`, as soon as a path or a command in it proves wrong. A wrong line there costs every later session.
- Do not repeat in prose what the code or a generated reference already states. Link to it.
