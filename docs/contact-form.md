# Contact form

The contact page (`/contact`, `/en/contact`) has a self-hosted form. It is the only server-side code in this repository.

> **Currently switched off** (owner decision, 2026-12-17).

## On/off switch

`CONTACT_FORM_ENABLED` in `worker/contact.ts` controls everything at once:

- `false`: the contact pages show the e-mail address instead of the form, `POST /api/contact` answers 503 "unavailable" (303 to `/contact/failed` without JavaScript) before reading the body, and the privacy policy states that the form is deactivated.
- `true`: the form, the endpoint and the full privacy section are back.

After changing it, set `privacyLastUpdated` in `src/config/legal.ts` to the current date and deploy. The tests cover both positions.

## Why server-side code

A form needs somewhere to deliver messages. Alternatives were rejected:

- **External form provider** (Formspree etc.): a new processor that receives every message, often with third-party scripts.
- **`mailto:` only**: kept as fallback, but many visitors have no mail client configured.

A Worker on the same Cloudflare account that already serves the site adds no new processor and no secret: Cloudflare Email Service is a binding, not an API key.

## Flow

```mermaid
flowchart LR
  F[Form on /contact] -- POST /api/contact --> W[Worker worker/index.ts]
  W -- checks --> W
  W -- send_email binding --> E[Cloudflare Email Service]
  E --> M[info@dominikhahn.io]
  W -- JSON or 303 --> F
```

- `wrangler.jsonc › assets.run_worker_first: ["/api/*"]`: only `/api/*` reaches the Worker. All other requests are served by the asset layer exactly as before (routing, 404 page, `_headers`).
- Without JavaScript the form posts normally; the Worker answers `303` to `/contact/sent` or `/contact/failed` (static, `noindex`).
- With JavaScript (`src/scripts/contact-form.ts`) the form posts via `fetch` with `Accept: application/json` and shows the result inline.

## Protection

| Layer             | What                                                                                                                                          |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Origin check      | `Origin` must equal the request origin (cross-site posts → 403). CSP `form-action 'self'` on the page.                                        |
| Method / type     | Only `POST` with `application/x-www-form-urlencoded` or `multipart/form-data`.                                                                |
| Size              | Body capped at 16 KiB (413).                                                                                                                  |
| Rate limits       | Workers Rate Limiting: 3 requests / 60 s per IP and 20 / 60 s globally (429). Counters are per Cloudflare location.                           |
| Validation        | Name 2–100, valid e-mail ≤ 254, company ≤ 120, message 20–5000 characters (`worker/contact.ts › LIMITS`).                                     |
| Header injection  | Line breaks and control characters are stripped from single-line fields; e-mails with whitespace or angle brackets are rejected.              |
| Spam              | Honeypot field, minimum fill time of 3 s (only when the JS timestamp is present), no links in the name, at most 3 links. Spam gets a fake OK. |
| No relay          | The binding may only send from `kontaktformular@dominikhahn.io` to `info@dominikhahn.io`. Visitors never receive an automatic e-mail.         |
| No storage / logs | Nothing is stored. On a send failure only the error code is logged, never the content. Observability stays off.                               |
| No third parties  | No CAPTCHA, no external scripts. The plain-text mail has the visitor's address as `Reply-To`.                                                 |

## Configuration (`wrangler.jsonc`)

| Name                        | Kind                 | Value                            |
| --------------------------- | -------------------- | -------------------------------- |
| `CONTACT_EMAIL`             | `send_email` binding | Cloudflare Email Service         |
| `CONTACT_RATE_LIMIT_IP`     | `ratelimits`         | 3 / 60 s                         |
| `CONTACT_RATE_LIMIT_GLOBAL` | `ratelimits`         | 20 / 60 s                        |
| `CONTACT_TO`                | var                  | `info@dominikhahn.io`            |
| `CONTACT_FROM`              | var                  | `kontaktformular@dominikhahn.io` |
| `SITE_NAME`                 | var                  | `dominikhahn.io`                 |

There are no secrets. Changing `CONTACT_TO`/`CONTACT_FROM` also requires updating the binding's `allowed_*` lists.

## One-time owner setup (Cloudflare dashboard)

Email Service requires the zone to use Cloudflare DNS. These steps create DNS records and are therefore an owner action:

1. Add the zone `dominikhahn.io` to Cloudflare if it is not there yet (see deployment.md).
2. **Email → Email Routing → Destination addresses**: add `info@dominikhahn.io` and confirm the verification mail. On the Workers Free plan, Email Sending only delivers to verified destination addresses (free of charge).
3. **Email → Email Sending**: onboard `dominikhahn.io`. Cloudflare adds MX/SPF on `cf-bounce.dominikhahn.io`, DKIM on `cf-bounce._domainkey.dominikhahn.io` and a DMARC record only if none exists. The existing MX records (STRATO, `smtpin.rzone.de`) are not touched.
4. Deploy (release workflow). Until steps 2–3 are done the form answers "could not be sent, please write by e-mail".

Cloudflare Email Sending is in public beta (since April 2026).

## Local development and tests

- `pnpm build && pnpm preview`: wrangler simulates the `send_email` and rate-limit bindings locally; nothing is sent.
- Unit tests: `tests/unit/contact-worker.test.ts` (validation, spam, header injection, Worker responses).
- E2E: `tests/e2e/features.spec.ts › contact form` submits the form through `wrangler dev`.
