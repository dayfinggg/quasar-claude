#!/usr/bin/env bash
set -u

kernel=$(uname -s)
printf 'os: %s\n' "$(uname -srm)"
printf 'shell: bash %s\n' "$BASH_VERSION"
printf 'login shell: %s\n' "${SHELL:-unknown}"

case "$kernel" in
  MINGW* | MSYS* | CYGWIN*)
    printf 'git bash: %s, path conversion %s\n' "${MSYSTEM:-unknown}" "$([ "${MSYS_NO_PATHCONV:-}" = 1 ] && echo off || echo on)"
    printf 'core.longpaths: %s\n' "$(git config --get core.longpaths 2>/dev/null || echo unset)"
    ;;
  *)
    if command -v sudo >/dev/null 2>&1; then
      if sudo -n true 2>/dev/null; then echo 'sudo: works without password'; else echo 'sudo: needs a password, use sudo -n and expect failure'; fi
    fi
    ;;
esac

printf 'locale: %s\n' "$(locale charmap 2>/dev/null || echo unknown)"
if sed --version >/dev/null 2>&1; then echo 'sed: GNU'; else echo 'sed: BSD'; fi

for tool in git rg fd fdfind jq curl wget python3 python py node npm pnpm uv docker gh pwsh timeout; do
  path=$(command -v "$tool" 2>/dev/null) || continue
  version=$("$tool" --version 2>/dev/null </dev/null | head -n 1)
  [ -n "$version" ] || version=$("$tool" --version 2>&1 </dev/null | head -n 1)
  printf '%s: %s | %s\n' "$tool" "$path" "$version"
done
