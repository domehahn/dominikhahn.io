# Legal configuration (Impressum & Datenschutz)

> The legal texts in this repository are **drafts generated without legal review**. They are not guaranteed to be complete or compliant. Have them reviewed before going live.

All legally relevant data lives in one place: **`src/config/legal.ts`**. Pages `/impressum` and `/datenschutz` render from it. Missing values are `null` and appear as highlighted "[… fehlt]" markers; both pages carry `noindex` and a warning box until everything is complete.

## Required before production

`pnpm check:production` lists what is missing and exits non-zero. Current state:

| Setting                            | Status                                 | Notes                                                                |
| ---------------------------------- | -------------------------------------- | -------------------------------------------------------------------- |
| `ownerName` / `businessName`       | ✓ Dominik Hahn / DH Agentic Consulting | from the project brief                                               |
| `address`                          | ✓ configured                           | ladungsfähige Anschrift (no P.O. box) — § 5 DDG                      |
| `email`                            | ✓ configured                           | § 5 DDG                                                              |
| `phone`                            | ✓ configured                           | fast direct contact; commonly a phone number                         |
| `hasVatId` / `vatId`               | **postponed** (`deferred`)             | state whether a USt-IdNr. exists; enter it if yes (§ 27a UStG)       |
| `economicId`                       | optional                               | Wirtschafts-Identifikationsnummer, if issued                         |
| `isRegistered` / `register`        | **postponed** (`deferred`)             | individual businesses are usually not registered — set `false` if so |
| `editorialResponsible.address`     | ✓ configured                           | § 18 Abs. 2 MStV (journalistic-editorial content, e.g. the blog)     |
| `supervisoryAuthority`             | ✓ configured                           | data protection authority of the federal state of the business seat  |
| `reviewed`                         | ✓ true (owner approval 2026-12-04)     | owner approval; not a professional legal review                      |
| `src/config/site.ts › email`       | ✓ configured                           | public contact address used on /contact and in the footer            |
| `src/config/profile.ts › reviewed` | ✓ true (2026-12-04)                    | owner confirms the About page texts (no invented facts)              |

Postponed questions are listed in `legal.deferred`. While one is unanswered (`null`), it neither blocks `pnpm check:production` nor renders a placeholder; the check prints it as an open item. Remove it from `deferred` once answered.

## Privacy policy notes

The draft privacy policy reflects the actual implementation: static hosting on Cloudflare (server logs), no cookies, no analytics, no third-party embeds, self-hosted fonts, `localStorage` only for the theme choice, client-side search, plain external/share links, contact by e-mail. Items marked "Prüfen" need owner input (DPA with Cloudflare and transfer mechanism, log retention, e-mail provider).

If any consent-requiring technology is ever added (analytics, embeds, external fonts), implement a consent mechanism **before** loading it and update the privacy policy. Do not add a cookie banner without such technology.

## Other

- The Impressum includes a draft statement on consumer dispute resolution (§ 36 VSBG) — verify it applies.
- The EU ODR platform was discontinued in 2025; no ODR link is included.
- English pages link to the German legal pages (labelled "German"); the German version is authoritative.
