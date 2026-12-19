# Pull requests and GitHub CLI

## Auth and expiring tokens

Run `gh auth status` (supports `--json hosts`) once. Exit code `4` from any `gh` command means missing or expired auth; a `refresh_expired` state in `gh auth status --json hosts` requires interactive `gh auth login` or `gh auth refresh` by the user.

Since `gh` 2.103 (default in 2.108), `gh auth login` uses expiring OAuth tokens refreshed automatically on github.com and GHE.com. Never cache `gh auth token` output because tokens rotate on refresh. Never kill `gh` (or Git when `gh` is the credential helper via `gh auth setup-git`) after a short timeout, because interrupting a refresh spends the old refresh token without saving the new one. `gh auth logout` revokes the OAuth token server-side and clears HTTPS Git helper credentials (`gh` 2.106; `--no-revoke` keeps it local-only).

## Creating, attaching media, and checks

Push first, then pass all required flags (`--head` avoids fork/push prompts). Preserve `.github/` PR template sections when present, and request reviewers or labels only when asked because both notify people.

```sh
git push -u origin <topic>
gh pr create --base <default> --head <topic> --title "..." --body-file pr.md --draft
gh pr ready
```

Attach local images or videos on `gh pr create|edit|comment|review` (`gh` 2.99 / 2.107) and `gh issue create|edit|comment` with repeatable `--attach './shot.png#Alt text'` (rewrites matching local Markdown references or appends them).

Run check watches in the background where supported (`gh pr checks` exits `8` while checks are pending; `--fail-fast` requires `--watch`; `bucket` is `pass|fail|pending|skipping|cancel`):

```sh
gh pr checks --watch --fail-fast
gh pr checks --json name,bucket,link --jq '.[] | select(.bucket == "fail")'
gh run view <run-id> --log-failed
```

On accounts enrolled in GitHub Event Streams (`gh` 2.105 / 2.108, preview), wait for reviews (`com.github.pull_request.review.submitted.v1`), comments (`com.github.pull_request.comment.created.v1`), or check suites without polling (`--count` or `--follow` keeps listening after the first event):

```sh
gh event listen --resource https://github.com/OWNER/REPO/pull/NUMBER --event com.github.pull_request.check_suite.status.changed.v1 --jq .data.conclusion
```

## Review comments, merging, and helpers

Since `gh` 2.99, `gh pr view` rejects `--comments` with `--json`; include `comments` inside `--json` for issue-level comments and query REST for line-level review comments (`{owner}/{repo}` resolve from CWD):

```sh
gh pr view 123 --json reviews,comments,reviewDecision
gh api repos/{owner}/{repo}/pulls/123/comments --jq '.[] | {path, line, body, user: .user.login}'
```

Prefer new commits after review starts unless a rewritten series is requested. Before merging, check allowed strategies with `gh repo view --json squashMergeAllowed,mergeCommitAllowed,rebaseMergeAllowed`, pass `--squash|--merge|--rebase` explicitly, and use `--match-head-commit <sha>` (aborts if new commits landed) or `--auto` (enqueues when merge queues are enabled); never pass `--admin` unless asked.

| Task | Command (`gh` version) |
| --- | --- |
| Check out PR into linked worktree | `gh pr checkout <n> --worktree <path>` (2.98) |
| Create linked issue branch in worktree | `gh issue develop <n> --checkout --worktree <path>` (2.99) |
| Read remote file or dir without cloning | `gh repo read-file <path> --repo OWNER/REPO [--ref <ref>]`, `gh repo read-dir` (2.95, preview) |
| Create SHA-256 repository | `gh repo create <name> --private --hash-algorithm sha256` (2.107, preview) |
| Delete private/internal repo with forks | `gh repo delete OWNER/REPO --yes --accept-cascading-deletion-of-private-forks` (2.104) |

## JSON and pagination traps

Parse `--json` output (empty `--json` lists valid fields) and filter with `--jq`; override the CWD remote with `-R OWNER/REPO`. `gh pr list`, `gh issue list`, and `gh search` silently cap at 30 items by default, so pass `-L <N>` when more may exist and query `gh api graphql` for `totalCount`. On `gh api --paginate`, `--slurp` combines pages into one array but cannot be used with `--jq` or `--template`. Note `-T`/`--template` selects a body template on `gh pr create` and `gh issue create`, not a Go output template.
