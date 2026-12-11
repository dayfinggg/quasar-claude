# Limits and access

These rules apply to input from outside, to authentication, to access to records, and to requests that clients repeat. They follow the OWASP API Security Top 10 of 2023, whose first entry is access to an object that the caller does not own.

## Who calls

- Require authentication on every endpoint by default, and mark the public ones one by one.
- Take a token from the `Authorization` header. A token in the address ends up in logs and in the browser history.
- Use the authentication of the framework or a maintained library. For sign-in of users through another party use OAuth 2 with the authorization code flow and PKCE.
- Store an API key as a hash, show it once, and let its owner revoke it.

## What the caller may do

- Check on every request that this caller may act on this very record. A valid sign-in and a known identifier are not a right to the record.
- Name the fields that a client may write one by one, and name the fields that an answer returns. A whole record bound from the request lets a client set its owner or its role, and a whole record returned leaks the next column added.
- Check the role on every administrative endpoint, and do not rely on a path that is hard to guess.

## Limits

- Bound everything a client controls, which is the size of the body, of each string and array, of a page, and of an uploaded file, and the time one request may take.
- Limit the rate for each caller, and answer `429` with `Retry-After`. Set a stricter limit on what costs money or effort, such as sign-in, mail, and export.
- Move work that takes long off the request. Answer `202` with the address of its state.

## Repeated requests

- A client repeats a request when the answer is lost, so a create or a payment can arrive twice. Accept an `Idempotency-Key` header on such requests, store the key with the answer, and send the stored answer for a repeat.
- Refuse the same key with a different body, and answer `409` while the first request with that key still runs.

## Browsers and transport

- Allow cross-origin calls from a fixed list of origins. Do not combine a wildcard origin with credentials.
- Protect a request that changes state and is authenticated by a cookie against cross-site request forgery.
- Serve everything outside localhost over TLS.
- Log each request with its identifier, the caller, the status, and the duration. Keep tokens, passwords, and personal data out of the log.
