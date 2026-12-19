# PHP

Baseline targets: PHP 8.6.0, 8.5, 8.4, 8.3, PER Coding Style 3.1, PHPStan 2.4.0, PHPUnit 13.5, Laravel 13, Symfony 8.2 / 7.4 LTS.

## Target detection and support status

Check in order: `composer.json` `require.php`, `config.platform.php` (production target emulation), CI matrix / Dockerfile, and framework floor (Laravel 13 supports PHP 8.3-8.6; Symfony 8.x requires 8.4+; Symfony 7.4 LTS requires 8.2+). Never use syntax newer than the target (parse error on older runtimes).

| Branch | Active support until | Security support until |
| --- | --- | --- |
| 8.2 | ended | 31 Dec 2026 |
| 8.3 | ended | 31 Dec 2027 |
| 8.4 | 31 Dec 2026 | 31 Dec 2028 |
| 8.5 | 31 Dec 2027 | 31 Dec 2029 |
| 8.6 | 31 Dec 2028 | 31 Dec 2030 |

## Features by version and replacements

Use only features available at the project's target floor, and confirm the installed formatter and analyzer parse 8.5/8.6 syntax first.

| Since | Feature | Replaces | Caveat / use |
| --- | --- | --- | --- |
| 8.1-8.2 | Backed enums, `readonly class`, DNF types `(A&B)\|null`, `never`, first-class callables `trim(...)` | Class constant pseudo-enums, per-property `readonly` | Exhaustive `match` (throws `UnhandledMatchError`, compares strictly) |
| 8.3 | Typed class constants, `#[\Override]`, `json_validate()`, readonly reassignment in `__clone` | Untyped constants, decode-just-to-validate | |
| 8.4 | Property hooks, asymmetric visibility (`public private(set)`), `array_find`/`any`/`all`, `new Foo()->bar()`, lazy objects (`newLazyGhost`/`newLazyProxy`), `#[\Deprecated]`, `mb_trim`, `Dom\HTMLDocument`, `BcMath\Number` | Boilerplate getters/setters, manual search loops, `DOMDocument` HTML, float money math | Hooks cannot combine with `readonly`; `unset()` throws `Error`; references/array element writes bypass `set` hooks; do not replace stable library `getX()` methods |
| 8.5 | Pipe operator `\|>`, `clone($obj, ['k' => $v])`, `#[\NoDiscard]` + `(void)` cast, `array_first`/`array_last`, `Uri\Rfc3986\Uri` & `Uri\WhatWg\Url` | Hand-written `withX()` copiers, `reset()`/`end()`, `parse_url()` | Wrap arrow functions in parens `\|> (fn($s) => ...)`; no by-ref callables; `(void)` is a statement, not expression |
| 8.6 | Partial function application `f(1, ?)` / `f(1, ...)`, `Time\Duration`, `clamp()`, `SortDirection`, readonly property defaults, `Io\Poll`, stream exceptions (`StreamErrorMode::Exception`), `#[\Override]` on constants, `UriBuilder`/`UrlBuilder` | Wrapper closures, untyped timeout ints, magic sort ints | Partial args evaluate at closure creation; cannot apply to `new`, `compact()`, `extract()`; first-class callables in `array_map`/`filter` compile to loops in 8.6 |

Deprecated patterns to replace in touched code:
- 8.4 deprecations: implicit nullable `Foo $x = null` -> `?Foo $x = null`; `trigger_error(..., E_USER_ERROR)` -> throw exception; `lcg_value()` -> `Random\Randomizer::getFloat()`.
- 8.5 deprecations: `__sleep()`/`__wakeup()` -> `__serialize()`/`__unserialize()`; `(boolean)`/`(integer)`/`(double)`/`(binary)` -> `(bool)`/`(int)`/`(float)`/`(string)`; backtick shell operator -> `proc_open` with arg array; `null` array key -> `''`.
- 8.6 deprecations: `is_double`/`is_long`/`is_integer`/`doubleval` -> `is_float`/`is_int`/`floatval`; `spl_object_hash()` -> `spl_object_id()`; `return` in `finally`; `mb_ereg*`/`mb_split` -> `preg_*` with `u` modifier.

## Typing, errors and security traps

- Put `declare(strict_types=1);` in every new file (including scripts and tests), because strict mode applies to calls made from the declaring file. Use PHPDoc only for generics and array shapes that native types cannot express.
- Model immutable values as `final readonly class` with promoted constructor properties and constructor validation.
- Errors: never use `@` error suppression (custom error handlers still run); never lower `error_reporting` below `E_ALL`; disable `display_errors` in production; throw domain exceptions or return `#[\NoDiscard]` result objects instead of `false`/`null`. On PHP 8.6, check returns of `fclose()`, `file_put_contents()` and `copy()` (now return `false` on flush/close failure), or enable `StreamErrorMode::Exception`.
- Security traps:
  - SQL: PDO prepared statements (`PDO::connect()` returns driver-specific subclass on 8.4+); allowlist column/table names via enums.
  - XSS & JSON: `htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8')`; `json_encode` with `JSON_THROW_ON_ERROR` (plus `JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT` in HTML).
  - Passwords & tokens: `password_hash($p, PASSWORD_DEFAULT)` (bcrypt default cost 12 since 8.4; truncates at 72 bytes and stops at NUL) or `PASSWORD_ARGON2ID` (verify via `password_algos()`); store in 255-byte column; check `password_needs_rehash()`. Use `random_bytes()`/`random_int()` (never `rand()`/`uniqid()`) and `hash_equals($known, $userInput)`.
  - Deserialization: never call `unserialize()` on untrusted data even with `allowed_classes` (autoloading/instantiation executes code); use JSON.
  - Uploads & commands: never trust `$_FILES['x']['type']` or `full_path`; verify `UPLOAD_ERR_OK`, size, `finfo` (`FILEINFO_MIME_TYPE`), generated filename, `move_uploaded_file()`. Spawn processes with `proc_open` + argument array (no shell).
  - URLs & sessions: use `Uri\Rfc3986\Uri` / `Uri\WhatWg\Url` on 8.5+ instead of `parse_url()` (avoids parser-differential SSRF). PHP 8.6 defaults `session.use_strict_mode=1`, `session.cookie_httponly=1`, `session.cookie_samesite=Lax` (set explicitly on <=8.5).

## Tooling, frameworks and performance

- Respect existing `.php-cs-fixer.dist.php`, `pint.json`, `phpstan.neon`, `rector.php` and `composer.json` scripts. Default style is PER Coding Style 3.1 (4 spaces, LF, trailing commas on multiline lists, modifier order `abstract`/`final`, visibility, set-visibility, `static`, `readonly`, type, name; defines layout for hooks, asymmetric visibility and `|>`).
- PHP-CS-Fixer: verify PHP 8.6 parser support (earlier versions needed `--allow-unsupported-php-version=yes`); Pint `--test` checks without modifying.
- PHPStan 2.4: levels 0-10 (`max` = 10, flags implicit `mixed`; level 6 flags missing types). Prefer `// @phpstan-ignore identifier (reason)` over `@phpstan-ignore-line`; never add new errors to a baseline.
- Rector: `withPhpSets()` reads `composer.json`; always inspect `vendor/bin/rector process --dry-run`.
- Tests: PHPUnit 13.5 (PHP 8.4+), 12.5 (8.3+), 11.5 (8.2+) or Pest 5 (8.4+). Use attributes (`#[Test]`, `#[DataProvider]`), `createStub()` when only stubbing return values and `createMock()` only when verifying calls (PHPUnit warns on mocks without expectations).
- Perf: enable `composer install --no-dev --optimize-autoloader` in production; keep `opcache.save_comments=1` for Doctrine/PHPUnit; JIT is off by default since 8.4 (measure before enabling `opcache.jit=tracing`). In Laravel 13 Eloquent, prevent N+1 with `with('author:id,name,book_id')` and `Model::preventLazyLoading(!$this->app->isProduction())` in dev. Use generators for large streams (`Pdo\Pgsql::ATTR_CHUNK_SIZE` on 8.6).
- Dependencies & verification order: commit `composer.lock`, prefer PSR interfaces (PSR-3/11/14/18/20), run `composer validate --strict` -> formatter check -> PHPStan/Psalm -> PHPUnit/Pest -> `composer audit --locked --abandoned=fail`.
