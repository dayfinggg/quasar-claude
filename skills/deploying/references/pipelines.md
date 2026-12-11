# Pipelines

These rules apply to a pipeline that builds, tests, or deploys. GitHub Actions, Gitea Actions, and Forgejo Actions share one workflow syntax. Gitea reads `.gitea/workflows`, Forgejo reads `.forgejo/workflows`, Woodpecker reads `.woodpecker.yaml`, and GitLab reads `.gitlab-ci.yml`.

## What it runs

- Let the pipeline run the same commands that a developer runs, through the scripts of the project. A check that exists only in the pipeline cannot be run before a push.
- Run the format check, the linter, the type checker, the tests, and the build, the fast ones first.
- Pin the versions of the runtime and the tools, install from the lock file, and cache the dependencies by the hash of the lock file.
- Run on every pull request and on every push to the main branch. Cancel a run that a newer push replaced, and never cancel a deploy in the middle.

## Least privilege

- Give the job token read access by default, as in `permissions: contents: read` at the top, and widen it for the one job that needs more.
- Pin an action from a third party to a full commit hash. A tag can be moved to other code.
- Hand a secret only to the step that uses it, and do not print it.
- Pass text that an outsider controls, such as the title of a pull request or the name of a branch, through an environment variable. Written into a `run` line it becomes part of the script.
- Do not check out the code of a pull request in a workflow that runs with secrets, such as one on `pull_request_target`.

## Your own runners

- A runner executes the code of the repository on your machine. Attach it only to repositories you trust, and never let it run pull requests from strangers.
- Run each job in a fresh container, on a machine other than the one that serves production.
- Do not give a job the Docker socket of the host, since that is root on the host.

## Build once

- Build one image for a commit, tag it with the commit hash, push it to your own registry, and deploy that very image to every environment.
- Deploy from the pipeline over SSH with a key that may run the deploy command and nothing else, and ask for approval before production.
- Check a workflow file with `actionlint` where it is installed.
