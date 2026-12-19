# C and C++

Baseline targets: C23, C2y (draft), C++23, C++26 (DIS re-ballot pending), GCC 15/16, Clang 23, MSVC 14.52 (VS 2026), CMake 4.5.1.

## Target detection and standard status

Inspect `compile_commands.json` first (ground truth per-file flags), then `CMakeLists.txt` (`CMAKE_CXX_STANDARD`, `target_compile_features`), `CMakePresets.json`, `meson.build`, `Makefile`, `.bazelrc`, and compiler `--version`. Check feature-test macros (`__cplusplus`, `__cpp_lib_*`, `__STDC_VERSION__`) rather than guessing from compiler versions, because system standard libraries (such as macOS libc++) can lag the compiler.

- Never raise the project's standard unasked. In CMake set standards with `target_compile_features(app PRIVATE cxx_std_23)` and `set(CMAKE_CXX_EXTENSIONS OFF)` rather than global flags. Note GCC 16 defaults C++ to GNU C++20 (GCC <=15 defaults to C++17) and GCC 15+ defaults C to `gnu23`.
- C++23: production-ready across MSVC 14.52 (`/std:c++23`, STL feature complete), GCC 14-16 and Clang 18-23. Key first-supported versions (cppreference): `std::expected` (GCC 12, Clang 16, MSVC 19.33), `std::print` (14, 18, 19.37), deducing `this` (14, 18, 19.43), `std::flat_map` (15, 20/21, 19.51), `std::mdspan` (16, 18, 19.39), `std::generator` (GCC 14, MSVC 19.43, not listed on Clang).
- C++26: technical work completed in 2026, with the first ISO DIS ballot failing over Contracts (P2900) and a second ballot prepared; check current ISO status. Treat C++26 as unpublished: Reflection (`-freflection`), Contracts and erroneous uninitialized behavior are GCC 16 only; `std::execution` lacks mature compiler/library support. Portable C++26 pieces available behind feature checks: `#embed` and pack indexing `Ts...[0]` and `= delete("reason")` (GCC 15, Clang 19), `std::inplace_vector` (GCC 16). Clang uses `-std=c++2c`; GCC uses `-std=c++26`.
- C23 (ISO/IEC 9899:2024): GCC 14+ and Clang 18+ accept `-std=c23`, but MSVC supports only a small subset (`typeof` 19.39, `#elifdef` 19.40); do not use C23 in MSVC-built projects. C2y is still a draft (`defer` moved to a Technical Specification).

## C++ outdated patterns and replacements

| Old | Modern | Notes |
| --- | --- | --- |
| Raw `new`/`delete`, manual `lock()`/`unlock()` | Values, containers, `std::make_unique`, `std::scoped_lock` | Reserve `std::shared_ptr` for genuine shared ownership |
| `typedef`, `NULL`, `#define` constants | `using`, `nullptr`, `inline constexpr` | |
| SFINAE / `std::enable_if` | `requires` clauses and concepts (C++20) | |
| Pointer + length pair | `std::span<const T>` / `std::span<T>` (C++20) | Non-owning view; never store past container lifetime |
| `printf` / `iostream` formatting, `std::endl` | `std::format`, `std::print` (C++23), `'\n'` | Compile-time format checks; `std::format_to` into reused buffers in hot loops |
| `std::bind`, erase-remove idiom | Lambdas, `std::erase_if` (C++20), `std::ranges` | Materialize lazy range views via `std::ranges::to` (C++23) when iterated repeatedly |
| `std::thread` + manual stop flags | `std::jthread` + `std::stop_token` (C++20) | Auto-joins on destruction |
| Global `errno` / out-param error codes | `std::expected<T, E>` (C++23) with `and_then`/`transform`/`or_else` + `[[nodiscard]]` | Respect `-fno-exceptions` builds; never mix error models casually |
| Tagged class hierarchy (closed set) | `std::variant` + exhaustive `std::visit` | Omit `default` so new alternatives fail compilation |
| Plain `enum` + casts | `enum class` + `std::to_underlying` (C++23) | |
| `__FILE__`/`__LINE__` macros | `std::source_location` (C++20) | |

C++ lifetime and perf traps:
- Follow Rule of Zero; mark custom move operations `noexcept` so `std::vector` moves on reallocation. Never write `return std::move(local);` (blocks copy elision).
- Never store or return `std::string_view` bound to a temporary `std::string`, and never pass it to C APIs expecting NUL termination.
- Range-for over a temporary chain (`for (auto x : make().items())`) dangles on compilers predating P2718R0 (fixed in GCC 15, Clang 19, MSVC 19.51); bind the owner first for older compilers. Capture by value in stored/threaded lambdas and pass by value into coroutines.
- Modules: `import std;` works on GCC 15 (`-fmodules`, experimental), Clang 18.1.2+ and MSVC 14.36+ with CMake 4.5 + Ninja 1.11, but header units, Visual Studio imported targets, and mixed header tooling remain rough; do not migrate existing header projects unasked.
- Perf: prefer contiguous `std::vector` and `std::flat_map` over node-based `std::list`/`std::map`; avoid `std::regex` and `std::function` in hot loops; use `std::from_chars`/`std::to_chars` over throwing `std::stoi`; profile optimized `-O2 -g` builds.

## C23 features and C safety traps

- Useful C23 replacements (GCC 13-15, Clang 15-19; avoid if MSVC must build): `nullptr`, `constexpr` objects, `typeof`/`typeof_unqual`, `#embed` (replaces `xxd -i`), `bool`/`true`/`false` keywords, `[[nodiscard]]`, `<stdckdint.h>` (`ckd_add`/`ckd_sub`/`ckd_mul` replacing manual overflow checks; fallback `__builtin_add_overflow`/`mul_overflow`), `memset_explicit` (prevents dead-store elimination when clearing secrets; fallback `memset_s` if `__STDC_LIB_EXT1__`).
- GCC 15 union trap: `{0}` initializes only the first union member; use `{}` or `-fzero-init-padding-bits=unions`.
- Bounds and UB: pass `(T *data, size_t len)` pairs or a slice struct everywhere; check `snprintf` return >= size for truncation; never use `gets`, `strcpy`, `strcat`, `sprintf`, `scanf("%s")`, `strncpy` (may omit NUL) or `atoi` (use `strtol` with `errno = 0` + `endptr`/`ERANGE`); never `malloc(n * sizeof(T))` without overflow check (use `calloc` or `reallocarray`); never pass user strings as format strings (`printf("%s", s)`); never `memcmp`/serialize structs raw (padding bytes are unspecified); ban VLAs on untrusted sizes (`-Wvla`); use `open` + `fstat` with `O_CLOEXEC` and `mkstemp` to avoid TOCTOU; never `system`/`popen` on user input (use `execv`).

## Warnings, hardening, sanitizers and build tooling

- Warnings (GCC/Clang): `-Wall -Wextra -Wpedantic -Wconversion -Wshadow -Wformat=2 -Werror=format-security -Wimplicit-fallthrough`; keep `-Werror` in CI, not downstream user builds. GCC 14+ errors by default on implicit function declarations, incompatible pointers and int-pointer conversions.
- OpenSSF production hardening flags (apply when maintainers accept binary changes, note in report): `-D_FORTIFY_SOURCE=3` (with `-O1+`, incompatible with ASan), `-D_GLIBCXX_ASSERTIONS` (libstdc++), `-D_LIBCPP_HARDENING_MODE=_LIBCPP_HARDENING_MODE_FAST` (libc++, must match across all translation units before any header), `-fstack-protector-strong`, `-fstack-clash-protection`, `-fstrict-flex-arrays=3`, `-fcf-protection=full` (x86-64) / `-mbranch-protection=standard` (AArch64), `-fPIE -pie -Wl,-z,relro,-z,now,-z,noexecstack`. Note `-ftrivial-auto-var-init=zero` masks uninitialized reads in tests, so keep sanitizers active in CI.
- Sanitizers (mandatory on memory/parsing/integer/threading changes):
  - ASan + UBSan: `-fsanitize=address,undefined -fno-omit-frame-pointer -fno-sanitize-recover=all -O1 -g`
  - TSan (separate build): `-fsanitize=thread -O1 -g`
  - MSan (Clang, requires instrumented libs): `-fsanitize=memory`
- Tooling: format changed lines only with `git clang-format` using `.clang-format`; lint via `clang-tidy` using `compile_commands.json` (`CMAKE_EXPORT_COMPILE_COMMANDS=ON`); use `cmake --preset` / `ctest --preset` when `CMakePresets.json` exists; stick to the project's existing package manager (vcpkg, Conan, FetchContent, submodules).
