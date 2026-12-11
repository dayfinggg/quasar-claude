# Commands and tools
A command that fails costs the user more time than the check that would have caught it, so write each command for the machine it runs on and know that it will work before you run it.

- Write each command for the shell that runs it. Git Bash, PowerShell, and a remote Linux shell differ in syntax, quoting, variables, and path style, so use the native form of that shell and quote every path.
- Before the first use of a program that this machine may lack, such as `make`, `zip`, or `jq`, check that it is installed, with `command -v` in a POSIX shell or `Get-Command` in PowerShell. When it is missing, do the job with a program that is there.
- Before you run code that imports a library, check where the project keeps its dependencies and run it with the project's own interpreter or environment. When a declared dependency is missing, install it with the project's package manager into that environment.
- Use only the subcommands and flags that you have seen in the program's `--help`, in its documentation, or in the project's files, and read `--help` before the first use of a program you rarely use. Take the current form of a command, such as CIM cmdlets in place of `wmic` and `python -m pip` in place of bare `pip`.
- Put code of more than one line into a script file or a quoted heredoc, because nested quotes inside an inline command are the usual cause of a broken command.
- Run a server, a watcher, or a command that may take more than about a minute in the background with the tool's background option, and carry on with other work while it runs. Pass the flags that keep a command from waiting for input or opening a pager.
- Wait for a result, not for time. Take the end of a background command from its notification, and check that a server is ready by retrying the real request for a short time. The user has seen a fixed `sleep` before a check and does not want it.
- Do independent things in one step, so send independent tool calls together, give one command many files, and join related checks in one command.
- When a command fails, read the error and change the command, because the same command or a guessed flag fails again.
- Leave the machine as you found it. Keep helper scripts and temporary files in the scratchpad or a temporary directory, and before the report delete the files and caches that your commands created, such as `__pycache__` and `.pytest_cache`, and stop the processes that you started.
