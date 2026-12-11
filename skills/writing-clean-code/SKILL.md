---
name: writing-clean-code
description: Holds the rules for writing and changing code. Use at the start of every task that adds, edits, fixes, refactors, reviews, or designs code in any language, before the first edit, also when the task is one function, a small bug fix, or a short script, and when the request says nothing about quality, because these rules are stated nowhere else in the session. Leads to short rule files on naming and functions, module design, architecture, design patterns and when one is worth its cost, error handling, testability, security, performance and scaling, refactoring, and the idioms of Python, TypeScript, JavaScript, React, Go, Rust, Java, Kotlin, C#, C, C++, Swift, PHP, Ruby, SQL, and shell.
---

# Writing clean code

The rules of this skill live in the files under `references/`, and this file only says which of them to read. Clean code here is the simplest code that does the task correctly and that the next person can read and change safely, so a pattern, a layer, or an abstraction goes in only where the task itself needs it. The rules shape the code that the task asks for and do not widen the task, so code that the task does not touch stays as it is.

## Steps

1. Read `references/core.md` in full before the first edit. It holds the rules for every change, and the other files use its terms.
2. Read the file for each language that you write or change, in full, before the first edit in that language.
   - Python: `references/python.md`
   - TypeScript, JavaScript, and Node: `references/typescript.md`
   - React: `references/react.md`, together with `references/typescript.md`
   - Go: `references/go.md`
   - Rust: `references/rust.md`
   - Java and Kotlin: `references/java-kotlin.md`
   - C#: `references/csharp.md`
   - C and C++: `references/cpp.md`
   - Swift: `references/swift.md`
   - PHP: `references/php.md`
   - Ruby: `references/ruby.md`
   - SQL and database schemas: `references/sql.md`
   - Shell scripts: `references/shell.md`

   A language with no file here follows `references/core.md` and the official style guide of that language.
3. Check the task against every line below, and read the file of each line that fits, in full, before you write that part. A function that takes input from outside or reaches outside the process fits the first two lines at least.
   - The code calls the network, the disk, a database, or another process, or it parses input that may be malformed: `references/errors.md`
   - The code handles input from a user or another system, credentials, file paths, SQL, HTML, or shell commands: `references/security.md`
   - The code loops over data that can grow, queries a database, caches, runs work concurrently, or must serve more load: `references/performance.md`
   - The task adds or reshapes a function signature, a class, a module, or a package: `references/design.md`
   - The task starts a project or a service, or decides where code and data live and how the parts talk to each other: `references/architecture.md`
   - You are about to add an interface, a base class, a factory, or another pattern, or the code branches on a type in several places: `references/patterns.md`
   - The task writes or changes tests, or the code under change is hard to test: `references/testing.md`
   - The task restructures existing code or changes code that has no tests: `references/refactoring.md`
4. Write the change by the rules you read, in the style of the project.
5. Before the report, read your diff once against the checklist at the end of `references/core.md` and fix what it finds.

Read each file whole with the Read tool, one file in each call, and send the calls of one step together. The files are short, a part of a file misses the rules that apply, and a shell command that prints several files at once is cut off at the output limit. When the task moves into a new language or a new line of step 3 later in the session, read that file then.
