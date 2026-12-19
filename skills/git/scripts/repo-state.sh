#!/bin/sh
export GIT_PAGER=cat GIT_TERMINAL_PROMPT=0 GIT_OPTIONAL_LOCKS=0 LC_ALL=C

if ! top=$(git rev-parse --show-toplevel 2>/dev/null); then
  echo "not inside a git work tree"
  exit 1
fi

has_ref() {
  git rev-parse -q --verify "$1" >/dev/null 2>&1
}

has_path() {
  [ -e "$(git rev-parse --git-path "$1")" ]
}

operation=none
if has_path rebase-merge || has_path rebase-apply; then
  operation=rebase
elif has_ref MERGE_HEAD; then
  operation=merge
elif has_ref CHERRY_PICK_HEAD; then
  operation=cherry-pick
elif has_ref REVERT_HEAD; then
  operation=revert
elif has_path BISECT_LOG; then
  operation=bisect
fi

status=$(git status --porcelain=v2 --branch --untracked-files=normal)
header() {
  printf '%s\n' "$status" | sed -n "s/^# branch\.$1 //p"
}
count() {
  printf '%s\n' "$status" | grep -c "$1"
}

default_branch=$(git symbolic-ref --quiet --short refs/remotes/origin/HEAD 2>/dev/null)
filter=$(git config --get remote.origin.partialclonefilter)
hooks_dir=$(git rev-parse --git-path hooks)
active_hooks=$(find "$hooks_dir" -maxdepth 1 -type f ! -name '*.sample' 2>/dev/null | sed 's|.*/||' | tr '\n' ' ')
lfs=no
[ -f "$top/.gitattributes" ] && grep -q 'filter=lfs' "$top/.gitattributes" && lfs=yes

printf 'git version: %s\n' "$(git version | cut -d' ' -f3)"
printf 'root: %s\n' "$top"
printf 'operation in progress: %s\n' "$operation"
printf 'branch: %s\n' "$(header head)"
upstream=$(header upstream)
printf 'upstream: %s\n' "${upstream:-none}"
ahead_behind=$(header ab)
printf 'ahead/behind: %s\n' "${ahead_behind:-n/a}"
printf 'default branch: %s\n' "${default_branch:-unknown (git remote set-head origin --auto)}"
printf 'staged: %s  unstaged: %s  untracked: %s  conflicted: %s\n' \
  "$(printf '%s\n' "$status" | grep -c '^[12] [^.]')" \
  "$(printf '%s\n' "$status" | grep -c '^[12] .[^.]')" \
  "$(count '^?')" \
  "$(count '^u')"
printf 'stashes: %s\n' "$(git stash list | wc -l | tr -d ' ')"
printf 'worktrees: %s\n' "$(git worktree list --porcelain | grep -c '^worktree ')"
printf 'shallow: %s\n' "$(git rev-parse --is-shallow-repository)"
printf 'partial clone filter: %s\n' "${filter:-none}"
printf 'sparse checkout: %s\n' "$(git config --get core.sparseCheckout || echo false)"
printf 'git lfs: %s\n' "$lfs"
printf 'hooks path: %s\n' "$(git config --get core.hooksPath || echo default)"
printf 'hook files: %s\n' "${active_hooks:-none}"
config_hooks=$(git config --get-regexp '^hook\..*\.event$' | cut -d' ' -f2 | sort -u | tr '\n' ' ')
printf 'config hooks: %s\n' "${config_hooks:-none}"
printf 'signing: commit.gpgSign=%s gpg.format=%s\n' \
  "$(git config --get commit.gpgSign || echo false)" \
  "$(git config --get gpg.format || echo openpgp)"
printf 'line endings: core.autocrlf=%s .gitattributes=%s\n' \
  "$(git config --get core.autocrlf || echo unset)" \
  "$([ -f "$top/.gitattributes" ] && echo present || echo absent)"
echo 'recent commits:'
git log -8 --no-decorate --format='  %h %s' 2>/dev/null || echo '  none'
