# Lists in pages

These rules apply to every endpoint that returns a collection.

## Pages

- Page every collection from its first version. A page added later breaks each client that expected the whole list.
- Give the page size a default and a largest value. A request above the largest value gets the largest value, or it gets a `400`. State which of the two the interface does.
- Page by a cursor for a list that grows or changes. The answer carries the items and the cursor of the next page, as in `{"items": [...], "next_cursor": "..."}`, and the last page carries no cursor.
- Make the cursor an opaque string that holds the sort key of the last item. Clients send it back unchanged, so its inner form can change later.
- Sort by a key that is unique, or add the identifier as the last sort key, so no item is skipped or shown twice.
- Page by number or offset only for a small set where a user jumps to a page. An offset reads every skipped row, and it skips or repeats items when rows are added between two requests.
- Leave the total count out unless it is cheap or a client needs it, since a count of a large table costs a scan.

## Filters and order

- Filter by query parameters named after the fields, and sort by a parameter that takes fields from a fixed list, as in `sort=-created_at`.
- Answer `400` for a filter, a sort field, or a page size that the endpoint does not know. A parameter that is ignored in silence gives the client the wrong data.
- An empty result answers `200` with an empty list.

## Shape

- Use the same names for the items, the cursor, and the page size in every list of the interface.
- Keep the items of a list in the same shape as a single item, or a smaller one with the same field names.
