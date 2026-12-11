# Security

These rules apply to code that handles input from a user or another system, credentials, file paths, SQL, HTML, or shell commands. They follow the chapters of the OWASP Application Security Verification Standard, version 5. Treat every value that crosses a boundary as hostile until it is checked, and remember that a check in the client protects nothing.

## Input and output

- Validate on the server against what is allowed, which means a type, a range, a length, a format, or a fixed set of values. A list of forbidden patterns always misses one.
- Keep data out of code. Pass values to SQL through bound parameters, to a process as an argument array with no shell, and to HTML through the escaping of the template engine. Where a query needs a dynamic table or column name, pick it from a fixed list.
- Encode output for the place it goes, which differs for HTML text, an HTML attribute, a URL, JavaScript, a log line, and a spreadsheet cell.
- Do not pass untrusted data to `eval`, to a template compiled at run time, or to a deserializer that can build arbitrary objects, such as `pickle`, unsafe YAML loading, or native Java serialization.
- Write a regular expression that runs on user input without nested repetition, or bound the input length, because some patterns take exponential time.

## Files and addresses

- Build a file path from user input by resolving it and checking that the result stays inside the allowed directory. Give an uploaded file a generated name, a size limit, a check of its real type, and a place outside the served directory.
- When the server fetches a URL that a user supplied, allow only expected schemes and hosts and refuse addresses that resolve to the internal network.
- Redirect only to a path of your own site or to a host from a fixed list.

## Identity and access

- Use the authentication of the framework or a maintained library, and do not write your own password storage, session handling, or token format.
- Store a password only as a hash from an algorithm made for passwords, such as Argon2id, scrypt, or bcrypt. Limit the rate of sign-in attempts.
- Create session identifiers and tokens with the cryptographic random generator of the platform. Set session cookies with `HttpOnly`, `Secure`, and `SameSite`, and issue a new session at sign-in.
- Check a signed token fully before use, including its signature with a fixed algorithm, its expiry, its issuer, and its audience.
- Check permission on the server for every request, at the level of the single object. Knowing an identifier must not grant access to the record. Refuse by default.
- Take from a request only the fields that the user may set, named one by one, so a request cannot set `is_admin` or `owner_id`.
- Protect a state-changing request that is authenticated by a cookie against cross-site request forgery.

## Secrets and cryptography

- Keep credentials and keys out of the code, the repository, the logs, the error messages, and the URLs. Read them from the environment or a secret store.
- Use the high-level functions of a vetted cryptographic library with authenticated encryption, and do not invent a scheme or combine primitives by hand. Leave certificate verification on.
- Compare secrets with a constant-time function, and take random values for security from the cryptographic generator.

## Web specifics

- Rely on the automatic escaping of the framework, and treat every bypass of it as a place that needs proof, such as `innerHTML`, `dangerouslySetInnerHTML`, or a "safe" filter.
- Do not allow every origin together with credentials in a cross-origin policy.
- Return only the fields that the caller needs, since a whole record sent to the client leaks the columns added later.

## Dependencies and logs

- Before you add a package, check that it exists under that exact name, that it is the maintained one, and that the version is current. Language models invent package names, and attackers register them.
- Log sign-ins, refused access, and changes of rights with time and actor. Keep passwords, tokens, and personal data out of the log, and escape line breaks in logged input.
- Run the static analyzer or security linter that the project has configured on the changed files, and fix what it reports there. A rule in prose lowers the number of weaknesses, and only a tool finds the rest.
- Give each component the least access that it needs, in database rights, file permissions, and token scopes.
