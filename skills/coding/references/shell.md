# Shell scripts

These rules add to `core.md` for shell scripts. A shell script suits short glue between programs. When a script needs data structures, careful error handling, or more than about a hundred lines, write it in the project's main language.

## Safety

- State the shell in the first line, as in `#!/usr/bin/env bash`, and use only the features of that shell.
- Begin a Bash script with `set -euo pipefail`, so it stops on a failed command, an unset variable, or a failed step of a pipeline.
- Quote every expansion, as in `"$var"`, `"$(cmd)"`, and `"$@"`. An unquoted value is split on spaces and expanded as a file pattern.
- Check `cd` and other commands whose failure matters, as in `cd "$dir" || exit 1`.
- Do not use `eval`, and do not build a command line from input. Keep arguments in an array and expand it as `"${args[@]}"`.
- Put `--` before file arguments that come from a variable, and write a file pattern with a path prefix, as in `./*`, so a name that starts with a dash is not read as an option.
- Create temporary files with `mktemp`, and remove them in a `trap` on exit.

## Style

- Write `$(cmd)` for command substitution, `[[ ... ]]` for tests in Bash, and `(( ... ))` for arithmetic.
- Declare a function's variables with `local`, and assign a command's output on a separate line from the declaration, because `local x=$(cmd)` hides the exit status of the command.
- Name constants and exported variables in upper case and local variables in lower case, and mark constants `readonly`.
- Write errors and diagnostics to standard error, and exit with a non-zero status on failure.
- Put the code of a script with several functions into `main "$@"` at the end.
- Read lines with `while IFS= read -r line`, in place of a loop over the output of `cat` or `ls`. Feed the loop by redirection or process substitution, since a pipe runs it in a subshell and its variables are lost.

## Tools

Run ShellCheck on the script and fix what it reports, and format with `shfmt` where the project uses it.
