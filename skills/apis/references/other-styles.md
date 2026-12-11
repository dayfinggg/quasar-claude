# GraphQL, gRPC, and webhooks

## Which style

- Use HTTP with JSON resources for an interface that outside clients and browsers call. It needs no special client and works with caches and proxies.
- Use GraphQL when several kinds of client each read a different part of connected data, and the team owns those clients.
- Use gRPC between your own services, where a strict contract, generated clients, and streams matter.
- Use a webhook to tell another system that something happened.
- Keep to the style the project has unless the task asks for another.

## GraphQL

- Change the schema by adding types and fields, and mark what is retired with `@deprecated`. A GraphQL interface carries no version number.
- Page a list as a connection, with the arguments `first` and `after`, and `edges` with a cursor on each and `pageInfo` in the answer.
- Limit the depth and the cost of a query and the size of each page, because one request can ask for the whole graph.
- Load related objects in batches, with a loader for each request, or each field of a list runs its own query.
- Check access in the layer of business rules, for each object and field, so every path to the data passes the same check.
- Report a failure in the `errors` list with a stable code in `extensions`, and let a mutation return the object it changed.

## gRPC and Protocol Buffers

- A field number is the identity of a field on the wire. Do not change one and do not reuse one. Mark the number and the name of a removed field as `reserved`.
- Add fields, and do not change the type of an existing one.
- Make the first value of every enumeration an unspecified value with the number 0.
- Put the major version into the package name, as in `billing.v1`.
- Answer with the standard status codes, such as `INVALID_ARGUMENT`, `NOT_FOUND`, `ALREADY_EXISTS`, `PERMISSION_DENIED`, and `UNAVAILABLE`.
- Set a deadline on every call, since the default is to wait without end, and pass the remaining time on to the calls made further down.

## Webhooks

- Send an event as a `POST` with a JSON body that holds the type of the event, its identifier, its time, and its data.
- Sign the raw body together with the identifier and the time, with HMAC-SHA256. The Standard Webhooks specification names the headers `webhook-id`, `webhook-timestamp`, and `webhook-signature`.
- Treat an answer outside the `2xx` range and a timeout as a failed delivery, and repeat it with growing pauses for a stated time.
- As a receiver, check the signature over the raw bytes before you parse them, and refuse a time that is too old.
- As a receiver, answer `2xx` at once and do the work afterwards, drop an event whose identifier you have seen, and expect events out of order.
