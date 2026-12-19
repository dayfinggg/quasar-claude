# Style guides and tool lookup for other languages

Project configs (`.editorconfig`, formatter, linter, CI workflows) always override external guides.

## Fast lookup sequence

1. Check manifests, lock files and CI for the project's target version, formatter, linter and test command.
2. Confirm the current stable release and support status via the language's official release notes and `https://endoflife.date/`.
3. Scan official "what's new" notes between the project's target version and the current release for replacements and deprecations.
4. Run the official formatter rather than formatting manually, and follow the dominant linter's recommended rule set.

Useful primary-source queries: `<language> release notes <year>`, `<language> what's new <version>`, `<language> coding conventions site:<official domain>`, `<framework> upgrade guide <version>`. Prefer official domains and maintainer repos over secondary blogs.

## Primary guides, formatters and linters

| Language | Primary style guide | Formatter and linter |
| --- | --- | --- |
| Ruby | https://rubystyle.guide/ | RuboCop (https://docs.rubocop.org/rubocop/) or Standard |
| Dart / Flutter | https://dart.dev/effective-dart | `dart format`, `dart analyze` with `lints` |
| Elixir | https://hexdocs.pm/elixir/main/naming-conventions.html | `mix format`, Credo |
| Scala | https://docs.scala-lang.org/style/ | scalafmt, Scalafix |
| R | https://style.tidyverse.org/ | styler, lintr |
| Julia | https://docs.julialang.org/en/v1/manual/style-guide/ | JuliaFormatter |
| Shell | https://google.github.io/styleguide/shellguide.html | ShellCheck, shfmt |
| PowerShell | https://learn.microsoft.com/en-us/powershell/scripting/developer/cmdlet/strongly-encouraged-development-guidelines | PSScriptAnalyzer |
| Zig | https://ziglang.org/documentation/master/ | `zig fmt` |
| OCaml | https://ocaml.org/docs/guidelines | ocamlformat |
| Clojure | https://guide.clojure.style/ | cljfmt, clj-kondo |
| Haskell | https://kowainik.github.io/posts/2019-02-06-style-guide | Ormolu or Fourmolu, HLint |
| SQL | Target database manual | SQLFluff (https://docs.sqlfluff.com/en/stable/) |
| Multi-language | https://google.github.io/styleguide/ | Per language |
