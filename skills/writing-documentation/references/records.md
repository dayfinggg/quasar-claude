# Changelog, release notes, and decision records

## Changelog

- Keep the changelog in `CHANGELOG.md`, in the format of Keep a Changelog. The newest version comes first, each version has its date as year, month, and day, and changes not yet released collect under `Unreleased`.
- Group the entries of a version under `Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, and `Security`, and leave out a group that is empty.
- Write an entry for a person who uses the project, and say what changed for them. A list of commit subjects is not a changelog.
- Name every change that breaks existing use, with what the user must do. Name a deprecation in the release before the removal.
- Take the entries from the commits and the diff since the last release, and include no change that is not in them.
- Follow the version scheme the project has. Under Semantic Versioning a breaking change raises the first number, a new feature the second, and a fix the third.

## Release notes

- Release notes tell the users of one release what matters to them, in plain words, with the largest change first.
- State what to do before or after the upgrade, and the known problems.

## A record of a decision

- Write a record for a decision that shapes the structure of the system, its dependencies, or its interfaces, one decision in one record.
- Keep the records in the repository, numbered in order, in the place the project already uses, such as `docs/adr/`.
- Give each record a title, a status, the context, the decision, and the consequences. The status is proposed, accepted, deprecated, or superseded.
- In the context state the facts and the forces that pull against each other, without judging them.
- State the decision in full sentences, and list the consequences that hurt beside the ones that help.
- Leave an old record as it is when the decision changes. Mark it superseded, and link to the new record.
