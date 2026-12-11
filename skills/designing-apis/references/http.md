# Resources and HTTP

These rules follow RFC 9110, which defines what each method, status, and header means. Clients, proxies, and libraries act on those meanings, so an interface that keeps them works with tools its author never tested.

## Resources and methods

- Name a resource with a noun, a collection in the plural, and one item under it, as in `/orders` and `/orders/{id}`. Nest a resource under its owner one level deep at most.
- `GET` reads and changes nothing. `POST` on a collection creates an item. `PUT` replaces the whole item. `PATCH` changes the fields it names. `DELETE` removes the item.
- `PUT` and `DELETE` have the same effect when they are sent twice, and clients and proxies repeat them on that promise. Keep it.
- Give an action that fits no method its own sub-resource with `POST`, as in `POST /orders/{id}/cancellation`.

## Status of an answer

- A read or a change that worked answers `200` with the item. A create answers `201` with the item and a `Location` header that holds the address of the new item. A success with no body answers `204`.
- Work that goes on after the answer gets `202` and the address where its state can be read.
- A body that cannot be parsed answers `400`. A body that parses and breaks a rule answers `422`, or `400` where the interface already uses that. Choose one and keep it.
- A missing or bad credential answers `401` with a `WWW-Authenticate` header. A known caller without the right answers `403`. An item that does not exist answers `404`.
- A method that the path does not support answers `405` with an `Allow` header that lists the methods it supports. The standard requires that header.
- A clash with the present state, such as a duplicate or an outdated version, answers `409`. A body that is too large answers `413`, and a wrong media type `415`.
- Too many requests answer `429` with a `Retry-After` header.
- A fault of the server answers a `5xx` status. Bad input from a client never does, so an exception on bad input is a defect to fix.

## Headers

- Send `Content-Type` with every body, and check it on every request that has one.
- Set `Cache-Control` on purpose. Private data gets `no-store`, and data that may be cached gets an `ETag`, so a client can ask again with `If-None-Match`.
- Guard an update against a lost change with the `ETag` of the item in `If-Match`, and answer `412` when it no longer matches.

## Bodies

- Make the top level of every JSON body an object. A bare array leaves no place for a later field, such as the cursor of the next page.
- Keep one case for field names across the whole interface, and one name for one concept.
- Write a moment as an RFC 3339 string in UTC, as in `2026-03-14T18:42:07Z`, money as an integer of the smallest unit with a currency code, and an identifier as a string.
- Return the item after a create and after a change, so the client sees the values that the server set.
- Check every value at the boundary. Give every string and every array a largest size, and the whole body as well, because a size without a limit is a way to exhaust the server.
