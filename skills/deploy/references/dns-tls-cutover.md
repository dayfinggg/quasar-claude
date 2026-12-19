# Zero-downtime DNS and TLS cutovers

## End-to-end site or domain cutover order

Switching a domain or server without downtime depends on preparing the destination and certificates before any public DNS record moves:

1. Provision the new host, deploy the pinned artifact, and verify it locally before DNS changes by sending requests with the target `Host` header (`curl -fsS --resolve app.example.com:443:192.0.2.10 https://app.example.com/health`).
2. Lower DNS TTL on the records being moved to 300 seconds (or the provider minimum) at least one full old-TTL period before cutover so recursive resolvers expire long-cached entries in advance.
3. Obtain and install valid TLS certificates on the new host before switching traffic; use DNS-01 validation or an HTTP-01 challenge redirect if the domain still points to the old host.
4. Freeze writes or enable data sync as required by the data layer, then switch DNS records or load-balancer targets to the new host.
5. Verify live resolution, TLS handshake, HTTP status codes, and application logs on the new host while keeping the old host warm for immediate rollback if traffic still drains from cached resolvers.
6. After traffic stabilizes and old-TTL caches drain, raise TTL back to its normal value and decommission the old host.

## DNS TTL and Cloudflare transitions

TTL governs how long recursive resolvers cache a record; local OS or ISP resolvers can still hold entries slightly longer than the published TTL. Raising or lowering TTL right at cutover has no effect on resolvers that already cached the previous longer TTL.

When onboarding or migrating a full DNS zone to Cloudflare:

- Start every `A`, `AAAA`, and `CNAME` record in DNS-only (gray cloud) mode until nameservers are active, origin reachability is confirmed, and edge certificates are issued; enabling proxying prematurely breaks TLS or hits origin IP allowlists.
- Audit all records manually because automated zone scans miss records; explicitly check zone apex (`example.com`), `www`, `MX`, `SPF`, `DKIM`, and `_dmarc` `TXT` records to avoid `DNS_PROBE_FINISHED_NXDOMAIN` or mail outages.
- Turn off DNSSEC at the registrar before changing authoritative nameservers unless performing a coordinated multi-provider DNSKEY migration, because mismatched DS/DNSKEY signatures make the domain unreachable; re-enable DNSSEC only after the new zone is active.
- Note Cloudflare TTL rules: proxied records are fixed at `Auto` (300 seconds, non-editable), while DNS-only records allow 60 seconds to 1 day on non-Enterprise plans (30 seconds minimum on Enterprise, `Auto` = 300 seconds).
- Verify delegation directly against public resolvers and authoritative servers rather than relying solely on cached browser lookups:

```bash
dig ns example.com @1.1.1.1
dig ns example.com @8.8.8.8
dig example.com +trace
```

## Let's Encrypt issuance, staging, and rate limits

Always test new ACME clients, hooks, or challenge configurations against the staging directory (`https://acme-staging-v02.api.letsencrypt.org/directory`, e.g., Certbot `--dry-run` or `--test-cert`) or a local Pebble server in CI. Staging accounts are separate from production and issue untrusted test certificates, so never add staging roots to production trust stores.

Let's Encrypt enforces token-bucket rate limits that refill continuously; revoking certificates never resets consumed limits.

| Production limit | Cap | Refill rate |
| --- | --- | --- |
| New certificates per registered domain (or IPv4 / IPv6 `/64`) | 50 per 7 days (global across accounts) | 1 per 202 minutes |
| New certificates per exact set of identifiers | 5 per 7 days (global; no overrides) | 1 per 34 hours |
| New orders per account | 300 per 3 hours (up to 100 identifiers/cert) | 1 per 36 seconds |
| New registrations per IP / per IPv6 `/48` | 10 per 3 hours / 500 per 3 hours | 1 per 18 min / 1 per 22 s |
| Authorization failures per identifier per account | 5 per hour (no overrides) | 1 per 12 minutes |
| Consecutive authorization failures per identifier | 1,152 (pauses identifier until self-service unpause) | 1 per day; resets on success |

Store issued certificates, private keys, and ACME account keys on durable storage outside ephemeral containers or releases. Re-issuing on every container rebuild rapidly exhausts the 5-per-exact-set limit and breaks deployments if the CA is temporarily unreachable.

Choose the challenge type to match the topology: HTTP-01 requires inbound port 80 open (Let's Encrypt does not publish fixed validation IPs) and works across multi-frontend fleets by redirecting `/.well-known/acme-challenge/` to a hardened central validation server; DNS-01 fits wildcards and pre-cutover issuance before DNS points to the new server, and requires cleaning up old `_acme-challenge` TXT records so DNS responses stay small. Allow outbound port 443 for the ACME client and inbound TCP/UDP port 53 to authoritative DNS.

Do not hardcode intermediate certificates or Terms of Service URLs; let the client follow ACME `Link: rel="up"` and `Link: rel="terms-of-service"` headers. Prefer dual-cert configs (RSA 2048–4096 plus ECDSA P-256 or P-384) and never reuse an account key as a certificate key. Enable HSTS (recommended default `max-age` of 60 days) only once HTTPS is permanently reliable, because browsers turn any certificate mismatch or expiration into a non-bypassable hard failure.

## ACME Renewal Information (ARI, RFC 9773)

Use an ACME client that implements RFC 9773 ARI so the CA can schedule load-balanced renewals and trigger rapid replacements ahead of mass revocations.

- Clients fetch renewal guidance via an unauthenticated `GET` to `<renewalInfo>/<base64url(AKI_keyIdentifier)>.<base64url(DER_serial)>` (stripping trailing `=` padding) immediately after issuance and then on the schedule requested by the response's `Retry-After` header (which in ARI specifies the exact desired wait, not merely a minimum; clamp unreasonable values to 1 minute through 1 day, and back off 6 hours on long-term errors).
- Check ARI at least twice daily (or per `Retry-After`) and pick a uniform random time inside `suggestedWindow.start` through `suggestedWindow.end`; if that time is in the past, renew immediately. Stop polling once a certificate is replaced or expired.
- Include the `replaces` field (same certificate ID) in the `newOrder` request when renewing a predecessor certificate. On Let's Encrypt, ARI renewals carrying `replaces` (matching at least one identifier and not already replaced; duplicate replacement returns HTTP `409` `alreadyReplaced`) are exempt from all rate limits.
- Keep a fallback schedule in case ARI is unreachable: renew at one-third remaining lifetime (30 days left on 90-day certs), or halfway through lifetime for certificates valid under 10 days, at a randomized second with exponential failure backoff capped at once per day (for example 1 min, 10 min, 100 min, then 24 h).
