# PHP

These rules add to `core.md` for PHP code. Follow PER Coding Style and the PSR standards that the project uses.

## Types

- Begin every new file with `declare(strict_types=1);`.
- Declare the type of every parameter, return value, and property, with a nullable or union type where needed, and avoid `mixed`.
- Use `readonly` properties and constructor promotion for value objects, and an `enum` for a fixed set of values.
- Compare with `===`, since `==` converts types in surprising ways, and pass `true` as the strict argument of `in_array`.
- Declare visibility on every property, method, and constant, and make it `private` unless other code needs it.

## Structure

- A file either declares symbols or runs code with side effects, and one file does only one of the two.
- Load classes through Composer's autoloader with PSR-4 namespaces, and do not `require` class files by hand.
- Pass dependencies through the constructor, and avoid static state and global functions that reach for services.

## Errors and safety

- Throw exceptions for failures, catch the specific class, and never silence an error with the `@` operator.
- Query through PDO or the framework's query builder with bound parameters. Never place a variable into an SQL string.
- Escape output for HTML with the template engine's automatic escaping or `htmlspecialchars`.
- Hash passwords with `password_hash` and check them with `password_verify`, and take random values for secrets from `random_bytes` or `random_int`.
- Do not pass untrusted data to `unserialize`, `eval`, `include`, or a shell command.

## Laravel and Symfony

- Load the relations that a loop reads eagerly, with `with` in Eloquent or a join in Doctrine, to avoid a query for each row.
- Take input through a validated request object, and guard models against mass assignment with an explicit list of fillable fields.
- Keep controllers thin and put the rules into services or actions that receive their dependencies from the container.

## Tools

Use what the project has configured. The usual set is PHP-CS-Fixer or PHP_CodeSniffer for format, PHPStan or Psalm for static analysis, and PHPUnit or Pest for tests.
