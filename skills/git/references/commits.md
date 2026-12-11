# Commits

These rules say what goes into one commit and how its message is written. They hold for every commit, also for a one-line fix.

## One change in one commit

- A commit holds one logical change. Its subject needs no "and", it can be reverted alone, and the project builds and passes its tests after it. Tangled commits are slow to review, and a search for the commit that broke something stops at a commit that did five things.
- Read `git status` and `git diff` before you commit, group the changes by purpose, and make one commit for each group. A bug fix, a new feature, a refactoring, a formatting pass, and a documentation fix are five commits.
- Keep a change in structure apart from a change in behaviour, and keep a rename or a move apart from an edit of the same file, so each diff shows one thing.
- When a task includes commits, commit each logical step as soon as it works. One large diff split into commits afterwards groups the changes worse.
- Put a test into the commit of the code it tests.
- Stage by path with `git add <path>`. `git add -A` and `git add .` also stage files that nobody meant to commit.
- When one file holds two changes, stage one of them as a patch. Write the wanted hunks of `git diff <file>` to a patch file and run `git apply --cached <patch>`, because `git add -p` waits for a keyboard.
- Leave out secrets, local settings, build output, caches, dependencies, and editor files. An `.env` file, a key, or a token never goes into a commit, and the report names a secret that you left out.
- When the user asks to commit the changes and names none, commit every change in the working tree, new files included, except the paths of the rule above. When you commit your own work, commit what the task changed and leave other edits in the working tree as they are.

## Message format

Write every message in the Conventional Commits format.

```
<type>(<scope>): <description>

<body>

<footers>
```

- The type says what kind of change the commit is. `feat` adds a capability, `fix` corrects wrong behaviour, `docs` changes documentation only, `style` changes formatting only, `refactor` changes structure and keeps behaviour, `perf` makes something faster, `test` changes tests only, `build` changes the build or dependencies, `ci` changes the pipeline, `chore` is upkeep that touches no source or test, and `revert` undoes an earlier commit.
- The scope is optional. It is one noun for the part of the code that changed, named as the project names it, as in `fix(parser)`.
- The description says what the commit does, in the imperative mood, with a lower-case first letter and no period at the end. Keep the whole first line within 72 characters and aim for 50, because Git and its tools show that line alone.
- The body is optional and starts after one blank line, wrapped at 72 characters. It says why the change was needed and what was wrong before, since the diff already shows what changed. Take the reason from the task, the issue, or the failing test, because the diff does not hold it. Write no body when the first line says everything or the reason is not known.
- A breaking change gets `!` before the colon, a footer `BREAKING CHANGE: <what breaks and what to do>`, or both.
- A footer is a token and a value, as in `Refs: #123` or `Closes #123`. Write an issue number only when the task or the branch gives one, and never make one up.
- For a revert write `revert: <subject of the reverted commit>` and name the commit in the body with `This reverts commit <hash>.` and the reason.
- Keep the message Git writes for a merge commit.

## Language and the project's style

- Write the description and the body in the language of the project's earlier commit messages, and in English when the project has none. The type, the scope, and the footer tokens stay as the format gives them.
- Take nothing else from the earlier messages. Their prefixes, ticket brackets, tense, capital letters, final periods, and emoji are not copied, also when every earlier commit has them, because the user wants one standard format from now on.
- The one exception is a check of the project. When a commit hook or a pipeline rejects the message, write it the way that check requires.

## Examples

```
fix(cart): keep the coupon after a quantity change
```

```
feat(search): add filtering by publication date
```

```
docs: correct the install command for Windows
```

```
refactor(parser): extract the token scanner into its own module

The scanner and the grammar rules changed for different reasons and
kept colliding in one file. No behaviour changes.
```

```
feat(api)!: return timestamps in RFC 3339

Clients parsed three different date formats, and two of them lost the
time zone.

BREAKING CHANGE: the fields created and updated are strings in RFC 3339
now, so clients that read them as Unix seconds must parse the string.
Refs: #412
```

```
revert: perf(cache): reuse buffers across reads

This reverts commit 3f2a91c. The reused buffers leaked data from one
request into the next.
```

```
fix(auth): сохранять сессию при обновлении токена

Обновление токена стирало сессию, и пользователя выбрасывало на
страницу входа каждые пятнадцать минут.
```

## Making the commit

- Pass a message with a body through `git commit -F -` and a quoted heredoc, or through several `-m` options, one for each paragraph.
- Read `git log -1 --stat` after the commit and compare the files with what you meant to commit.
- Let hooks run. When a hook fails, fix what it reports and commit again, and do not pass `--no-verify`.
- Change the last commit with `git commit --amend` only while it is not pushed.
