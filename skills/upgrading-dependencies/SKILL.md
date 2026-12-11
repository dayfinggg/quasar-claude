---
name: upgrading-dependencies
description: Holds the rules for moving to a newer version of anything a project depends on. Use before the first step of every task that upgrades or updates a library, a package, a vendored copy, a framework, a language or runtime version, a container image, a database server, or an operating system, or that fixes a security advisory, also for one package, because a new version changes behaviour in places that no error points to.
---

# Upgrading dependencies

The rules of this skill live in the files under `references/`, and this file only says which of them to read. An upgrade is done when the code uses the new version as its authors meant, the program behaves as it did before, and a way back exists. So the work starts with what the new version changed, goes one step at a time, and ends with a check of the behaviour, not only of the tests.

## Steps

1. Read `references/method.md` in full before the first change.
2. Check the task against every line below, and read the file of each line that fits, in full, before you run that part.
   - `references/package-managers.md` for a package from npm, pnpm, Yarn, Bun, pip, uv, Poetry, Cargo, Go modules, Composer, or Bundler, and for a security advisory
   - `references/platforms.md` for a framework, a language or runtime version, or a tool that rewrites code for a new version
   - `references/servers.md` for an operating system, a container image, or a database server
3. Run the tests and save the output of the program before the upgrade, so there is something to compare with.
4. Read what changed between the old version and the new one, and search the project for every use of what changed.
5. Upgrade one step, adapt the code, and run the tests and the comparison again.
6. In the report name each change of behaviour that the new version brought and what you did about it.

Read each file whole with the Read tool, one file in each call, and send the calls of one step together. The code of this work also follows the skill `quasar:writing-clean-code`, so invoke that skill as well before the first edit.
