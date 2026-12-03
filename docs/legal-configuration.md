# Legal configuration (Impressum & Datenschutz)

> The legal texts in this repository are **drafts generated without legal review**. They are not guaranteed to be complete or compliant. Have them reviewed before going live.

All legally relevant data lives in one place: **`src/config/legal.ts`**. Pages `/impressum` and `/datenschutz` render from it. Missing values are `null` and appear as highlighted "[… fehlt]" markers; both pages carry `noindex` and a warning box until everything is complete.

## Required before production

`pnpm check:production` lists what is missing and exits non-zero. Current state:

| Setting                            | Status                                 | Notes                                                                |
| ---------------------------------- | -------------------------------------- | -------------------------------------------------------------------- |
| `ownerName` / `businessName`       | ✓ Dominik Hahn / DH Agentic Consulting | from the project brief                                               |
| `address`                          | **missing**                            | ladungsfähige Anschrift (no P.O. box) — § 5 DDG                      |
| `email`                            | **missing**                            | § 5 DDG                                                              |
| `phone`                            | **missing**                            | fast direct contact; commonly a phone number                         |
| `hasVatId` / `vatId`               | **missing**                            | state whether a USt-IdNr. exists; enter it if yes (§ 27a UStG)       |
| `economicId`                       | optional                               | Wirtschafts-Identifikationsnummer, if issued                         |
| `isRegistered` / `register`        | **missing**                            | individual businesses are usually not registered — set `false` if so |
| `editorialResponsible.address`     | **missing**                            | § 18 Abs. 2 MStV (journalistic-editorial content, e.g. the blog)     |
| `supervisoryAuthority`             | **missing**                            | data protection authority of the federal state of the business seat  |
| `reviewed`                         | **false**                              | set `true` only after a qualified review                             |
| `src/config/site.ts › email`       | **missing**                            | public contact address used on /contact and in the footer            |
| `src/config/profile.ts › reviewed` | **false**                              | owner confirms the About page texts (no invented facts)              |

## Privacy policy notes

The draft privacy policy reflects the actual implementation: static hosting on Cloudflare (server logs), no cookies, no analytics, no third-party embeds, self-hosted fonts, `localStorage` only for the theme choice, client-side search, plain external/share links, contact by e-mail. Items marked "Prüfen" need owner input (DPA with Cloudflare and transfer mechanism, log retention, e-mail provider).

If any consent-requiring technology is ever added (analytics, embeds, external fonts), implement a consent mechanism **before** loading it and update the privacy policy. Do not add a cookie banner without such technology.

## Other

- The Impressum includes a draft statement on consumer dispute resolution (§ 36 VSBG) — verify it applies.
- The EU ODR platform was discontinued in 2025; no ODR link is included.
- English pages link to the German legal pages (labelled "German"); the German version is authoritative.
