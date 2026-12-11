# Method

These rules hold for every upgrade, from one small package to a framework.

## Before the upgrade

- Start from a clean state. Commit or set aside other changes, run the tests, and see them pass, so a later failure belongs to the upgrade.
- Save what the program produces on a real input, such as a report, a page, or an exported file. The tests cover only a part of the behaviour, and the saved output shows the rest.
- Find the version in use and the version asked for, from the lock file or the installed package, not from memory.
- Check that the new version supports the runtime, the framework, and the other packages of the project.

## Read what changed

- Read the changelog, the release notes, and the migration guide for every version between the old one and the new one, in the copy that ships with the new version or on its official page. What you remember of a library is often its older interface.
- Look first under the headings for changed, removed, and deprecated things and for breaking changes.
- Sort the changes into three kinds. A renamed or removed thing fails loudly. A changed signature or type fails at the call. A changed default or a changed meaning fails in silence, since the code still runs and gives another result.
- Search the project for every use of each thing that changed, the uses that rely on an old default included. A call that passes no argument relies on the default.

## One step at a time

- Upgrade one dependency in one change, or one family that must move together.
- Cross one major version at a time, and move to the last release of the current major version first, where the deprecation warnings point to what the next one removes.
- Turn the deprecation warnings on and clear them before the next step.
- Where the project provides a tool that rewrites code for the new version, run it before you edit by hand, in a change of its own.
- Change the manifest and the lock file through the package manager, and commit both.

## Adapt the code

- Use the new interface as the new version means it. A wrapper that restores the old names, a patch to the library, and a pin that silently stays on the old version each leave the upgrade undone.
- Keep the behaviour of the program. Where a default changed, pass the old value in the call, unless the task asks for the new behaviour.
- Leave a library that is copied into the project byte for byte the same as its release, and change the code that calls it.
- Change only what the new version requires. A cleanup of other code is another task.

## After the upgrade

- Run the tests, the type checker, and the build, and compare the saved output with the new one. A difference is either a change the release notes name or a defect to fix.
- Check that the lock file holds the version asked for and that no other package moved without need.
- In the report name each change of behaviour the release notes listed, where the project was affected, and what you did. Name a difference in the output that you left in place.
- Keep the way back, which is the previous lock file in the history and one commit that can be reverted.
