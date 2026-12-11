---
name: designing-apis
description: Holds the rules for the design of an interface that other programs call over the network. Use before the first endpoint of every task that adds or changes an HTTP or REST API, a GraphQL schema, a gRPC service, or a webhook, with its routes, status codes, errors, pagination, limits, versions, or OpenAPI description, also for one endpoint, because clients build on every detail and a later fix breaks them.
---

# Designing APIs

The rules of this skill live in the files under `references/`, and this file only says which of them to read. An interface is a promise to programs that its author never sees. It follows the standard meaning of each method, status, and header, it answers every bad request with a clear error, and it changes only in ways that old clients survive.

## Steps

1. Read the interface that exists before you add to it, which means its routes, its field names, its error body, and its way of paging. A new endpoint follows them, because one interface in two styles costs every client more than either style. A style that is a defect, such as an error sent with status 200, is the exception.
2. Read `references/http.md` in full before the first endpoint of an HTTP interface.
3. Check the task against every line below, and read the file of each line that fits, in full, before you write that part.
   - `references/lists.md` for an endpoint that returns a collection
   - `references/errors.md` for an interface that has no error format yet, and for a change of the error format
   - `references/protection.md` for input from outside, authentication, access to records, rate limits, and requests that clients repeat
   - `references/contract.md` for a public interface, an OpenAPI description, a version, or a change to fields that clients already use
   - `references/other-styles.md` for GraphQL, gRPC, Protocol Buffers, and webhooks, and for the choice between the styles
4. Write the interface by the rules you read.
5. Call each endpoint that you added or changed. Try the success and each error it can return. Then try a body that is not valid, a value that is too large, and a method it does not support, and read the status, the headers, and the body of each answer.

Read each file whole with the Read tool, one file in each call, and send the calls of one step together. The code of this work also follows the skill `quasar:writing-clean-code`, so invoke that skill as well before the first edit.
