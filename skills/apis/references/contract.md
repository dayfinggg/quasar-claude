# The contract and its versions

These rules apply to a public interface, to its OpenAPI description, and to every change of fields that clients already use.

## The description

- Describe an HTTP interface in an OpenAPI document that lives in the repository beside the code. Check the current version of the specification at spec.openapis.org before you start a new document.
- Keep the document and the code from drifting. Generate one from the other, or test the answers of the running interface against the document.
- Give each operation its parameters, its request body, every status it can answer with the body of each, and one example.

## Changes that old clients survive

- Old clients survive a new endpoint, a new optional field in a request, a new field in an answer, and a new optional parameter.
- Old clients break on a removed or renamed field, a changed type or meaning, a new required field in a request, a stricter check of input, a changed default, a changed error code, and a changed way of paging.
- Tell clients in the documentation to ignore fields they do not know, since only then is a new field in an answer safe.
- Say for each fixed set of values whether new values can appear, because a client that handles three states may fail on a fourth.

## Versions

- Prefer to change in safe steps and to have no second version.
- When a break cannot be avoided, publish a new major version beside the old one, and keep the old one working until its clients have moved.
- Mark the version in one way across the interface, which is a prefix of the path such as `/v2` or a header. Follow the scheme the project has.
- Announce the end of an old endpoint with the `Deprecation` header of RFC 9745 and the `Sunset` header of RFC 8594, and with a date in the documentation.
- An interface between two services of one team still needs both sides to work during a rollout. Add the new field, deploy the readers, and remove the old field in a later release.
