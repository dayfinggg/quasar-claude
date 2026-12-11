---
name: writing-documentation
description: Holds the rules for writing documentation of software. Use before the first sentence of every task that writes or updates a README, a guide, a tutorial, reference pages, a changelog, release notes, a decision record, a runbook, or instructions for operating a service, also for one short section, because documentation written from memory names flags, paths, and steps that the project does not have.
---

# Writing documentation

The rules of this skill live in the files under `references/`, and this file only says which of them to read. Documentation is true when every command, flag, path, and number in it was read in the project or run, and it is useful when one kind of reader can do one kind of thing with it. These rules cover documents that the task asks for, and they do not ask for comments in code or for documents that nobody requested.

## Steps

1. Name the reader and what the reader wants to do with the page, and look at how the project's existing documents are written, in which language, and where they live.
2. Read `references/content.md` in full before the first sentence.
3. Check the task against every line below, and read the file of each line that fits, in full, before you write that part.
   - `references/readme.md` for a README
   - `references/guides.md` for a tutorial, a how-to guide, a reference page, or an explanation of a design
   - `references/records.md` for a changelog, release notes, or a record of a decision
   - `references/runbooks.md` for instructions to install, configure, upgrade, back up, restore, or repair a service
4. Read the code, the configuration, and the scripts that the page describes, and write the page from them.
5. Check the finished page against the project. Run each command and each example, look up each flag, option, path, and default in the code, and open each link. When something cannot be run here, say so in the report.

Read each file whole with the Read tool, one file in each call, and send the calls of one step together.
