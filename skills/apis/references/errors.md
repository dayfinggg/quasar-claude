# Errors

These rules apply when an interface gets its error format, and when that format changes. Where a format exists, keep it, because clients parse it.

## One format

- Send every error in one format, from every endpoint. That covers the unknown route, the unsupported method, the body that cannot be parsed, and the fault of the server, so replace the default error pages of the framework.
- For a new interface use the problem details of RFC 9457, with the media type `application/problem+json`. The fields are `type`, a URI that names the kind of problem, `title`, `status`, `detail`, and `instance`, and an interface may add its own fields.
- Give each kind of problem a stable code that programs can branch on, which is the `type` or a separate `code`. The text for people may change, and the code may not.
- Send the same status and the same code for the same condition everywhere.

## Useful and safe

- Report every invalid field of a request in one answer, each with the path of the field and the reason, so the client fixes all of them in one round.
- Say what is wrong and what would be right, as in a field that must be at most 200 characters.
- Keep stack traces, SQL, file paths, and names of internal hosts out of the answer. Log them on the server with the identifier of the request.
- Do not reveal whether an account exists in the answer of a sign-in or a password reset.
- Put an identifier of the request into a header of every answer and into the log, so one failed call can be found.
