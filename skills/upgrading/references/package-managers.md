# Package managers and advisories

Use the package manager the project has, which its lock file names, and read its current documentation when a command fails. Check that a package exists under the exact name in its registry before you add it, because a name recalled from memory can be wrong or taken by someone else.

## Commands

Each line gives the command that lists newer versions, the one that upgrades one package, and the one that installs exactly what the lock file holds.

- npm. `npm outdated`, `npm install name@version`, and `npm ci`.
- pnpm. `pnpm outdated`, `pnpm update name` or `pnpm update --latest name`, and `pnpm install --frozen-lockfile`.
- Yarn 2 and later. `yarn upgrade-interactive`, `yarn up name`, and `yarn install --immutable`.
- Bun. `bun outdated`, `bun update name`, and `bun install --frozen-lockfile`.
- pip with pip-tools. `pip list --outdated`, `pip-compile --upgrade-package name` followed by `pip-sync`, and `pip install --require-hashes -r requirements.txt`.
- uv. `uv tree --outdated`, `uv lock --upgrade-package name`, and `uv sync --locked`.
- Poetry. `poetry show --outdated`, `poetry update name`, and `poetry sync`.
- Cargo. `cargo update --dry-run`, `cargo update -p name`, and `cargo build --locked`.
- Go. `go list -u -m all`, `go get module@version` followed by `go mod tidy`, and `go build -mod=readonly`.
- Composer. `composer outdated`, `composer update vendor/name --with-all-dependencies`, and `composer install`.
- Bundler. `bundle outdated`, `bundle update --conservative name`, and `bundle install` with deployment mode set.

## Version ranges

- A caret range such as `^1.2.3` allows versions up to the next major one. Below 1.0 it allows only patch releases in npm, Cargo, and Composer, because a 0.x version may break at any release.
- Python uses its own scheme, where `~=1.4.2` means at least 1.4.2 and below 1.5.
- A Go module of major version 2 or later carries the version in its import path, as in `module/v2`, so a major upgrade changes the imports.
- A version number is a promise of the author and no proof. Read the changes of a minor release of a package that the project leans on.

## Security advisories

- List known weaknesses with the tool of the ecosystem, which is `npm audit`, `pip-audit`, `cargo audit`, `govulncheck ./...`, `composer audit`, or `osv-scanner` for several at once.
- Judge each finding before you act. Ask whether the package runs in production or only in the build, and whether the project calls the weak function with input from outside. `govulncheck` answers the second question by itself.
- Fix a real finding with the smallest upgrade that contains the fix, in a change of its own.
- Do not run `npm audit fix --force`, which installs new major versions without a look at what they break.
- When a finding is left open, write down its identifier and the reason.

## Updates on a schedule

- Renovate and Dependabot open a change for each new version. Renovate also runs on your own server and with Gitea, Forgejo, and GitLab.
- Group packages that move together, set a schedule, and let a release age for a few days before it is taken, which keeps out a release that was published by an attacker and pulled again.
- Merge automatically only patch and minor releases, and only where the tests are a real check.
