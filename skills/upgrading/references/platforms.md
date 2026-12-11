# Frameworks and runtimes

These rules apply to a new version of a framework, a language, or a runtime.

## Which version

- Choose a version that is still supported. Read the end-of-life dates on the project's own page, or on endoflife.date, at the time of the upgrade, since such dates are not something to recall.
- In production prefer a long-term support release where the platform has one, as Node.js and Java do.
- Check that the framework and the main packages support the new runtime before you move it, and move the runtime and the framework in separate changes.
- Change the version in every place that names it, in one change. These are the version file of the project, the manifest, the Dockerfile, and the pipeline.

## The official guide

- Follow the upgrade guide of the framework for the exact pair of versions, step by step. Find it on the official site, since a guide for another version leads astray.
- The guides live at stable addresses. React has an upgrade guide for each major version on react.dev, Next.js under its upgrading section, Angular at angular.dev/update-guide, Django under "How to upgrade Django", Laravel in the upgrade chapter of each version, and each language in its release notes.
- Cross the versions in the order the guide gives. Angular and Django ask for one major or feature release at a time.

## Tools that rewrite code

- Run the official rewriting tool first, on a clean working tree, and commit its result alone, so the mechanical change can be read apart from the manual one.
- Next.js has `npx @next/codemod`, and React has codemods named in its upgrade guides.
- Angular has `ng update`, which also runs the migrations of the packages.
- PHP has Rector, with `vendor/bin/rector process --dry-run` to see the change first.
- Python has `pyupgrade` and the upgrade rules of Ruff for the syntax, and `django-upgrade` for Django.
- Go has `go fix ./...`, and Rust has `cargo fix --edition` for a new edition.
- Java has OpenRewrite, with `mvn rewrite:dryRun` before `mvn rewrite:run`.
- Read the result of such a tool as you would read any change, and run the tests after it.

## Warnings

- Turn on the deprecation warnings before the upgrade, with `python -W error::DeprecationWarning` or `-Wa` in Python, and `node --trace-deprecation` in Node.js. Python hides them by default.
- Clear every warning on the old version first. What warns there is removed in the next one.
