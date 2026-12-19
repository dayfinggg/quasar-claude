# JVM with JUnit

## JUnit 6 baseline and breaking changes

JUnit 6.1.3 is the latest stable release (6.2.0 in milestones), Gradle 9.9.4 and Maven Surefire 3.7.0 are current.

- JUnit 6.0 requires Java 17+, Kotlin 2.2+, and Maven Surefire/Failsafe 3.0.0+, unifies Platform, Jupiter, and Vintage under one version number, and uses JSpecify nullability annotations.
- `junit-platform-runner` (`@RunWith(JUnitPlatform.class)`) and `junit-platform-jfr` were removed in 6.0 (JFR moved into `junit-platform-launcher`).
- Kotlin `suspend` test and lifecycle methods run via `runBlocking`; use `runTest` from `kotlinx-coroutines-test` when virtual time matters.
- ConsoleLauncher requires the `execute` subcommand in 6.0 and adds `--fail-fast`.
- JUnit 6.1 prunes internal framework frames from `AssertionFailedError` traces and adds experimental memory cleanup mode (`junit.platform.execution.memory.cleanup.engines.excluded` to opt out engines).

## Non-interactive subset commands

| Target | Command |
| --- | --- |
| Gradle class / method / pattern | `./gradlew test --tests CartTest` / `CartTest.rejectsUnknownCode` / `'com.app.cart.*'` (`*` matches `.` too) |
| Gradle dry run / tags | `./gradlew test --tests CartTest --test-dry-run` / `useJUnitPlatform { includeTags("fast"); excludeTags("slow") }` |
| Maven class / method / pattern | `mvn -Dtest=CartTest test` / `CartTest#rejectsUnknownCode` / `"-Dtest=Cart*Test, !*IntegrationTest"` |
| Maven tags / ConsoleLauncher | `<groups>fast &amp; !slow</groups>` / `java -jar junit-platform-console-standalone-6.1.3.jar execute --select-class com.app.CartTest --fail-fast` |

Surefire's single-test docs still qualify `#method` support around JUnit 4/TestNG, so verify the executed test count after a Maven method filter.

## Built-in extensions and parallel execution

- JUnit 6.1 built-in annotations replace JUnit Pioneer for JVM globals: `@DefaultLocale("de-DE")`, `@DefaultTimeZone("UTC")` (never run concurrently with each other), `@SetSystemProperty`, `@ClearSystemProperty`, and `@RestoreSystemProperties`.
- `@TempDir Path dir` supports `deletionStrategy` (6.1+) for handling locked-file cleanup; `@AutoClose` closes fields automatically.
- Parameterized sources include `@ValueSource`, `@CsvSource`, `@MethodSource`, and `@FieldSource`. `@ParameterizedClass` (experimental) runs every test and `@Nested` class per argument set.
- `@Timeout(5)` fails hanging tests; set `junit.jupiter.execution.timeout.threaddump.enabled=true` to print thread dumps on timeout.
- Parallel execution is off by default; enable in `junit-platform.properties` (`junit.jupiter.execution.parallel.enabled=true` and `mode.default=concurrent`), guarding shared state with `@ResourceLock` or `@Isolated`. JUnit 6.1 added `worker_thread_pool` (prevents `ForkJoinPool` oversubscription on blocking calls), default in 6.2 milestones.
- Enable Open Test Reporting XML via `junit.platform.reporting.open.xml.enabled=true`.

## Ecosystem tools and constraints

- Mockito 5.25 (use real objects and fakes first), JaCoCo 0.8.16 (Java 27 official, Java 28 class files experimental), PIT 1.31 (`mvn -DwithHistory test-compile org.pitest:pitest-maven:mutationCoverage`, Java 17+).
- `jqwik` 1.10.2 still runs on JUnit Platform 1.x (not JUnit 6), has uncertain future releases, and carries an Anti-AI usage clause since 1.10; ask the user before adding it.

## Outdated patterns

| Outdated | Current |
| --- | --- |
| JUnit 4 `@RunWith`, `@Rule`, `@Before`, `@Test(expected = ...)` | Jupiter `@ExtendWith`, extensions, `@BeforeEach`, `assertThrows` |
| `@RunWith(JUnitPlatform.class)` / Surefire 2.x | `@Suite` (`junit-platform-suite`) / Surefire 3.x |
| JUnit Pioneer for locale, time zone, system properties | built-in JUnit 6.1 annotations |
| `public` test classes/methods / `Thread.sleep` | package-private visibility / injected `java.time.Clock` and executor |
