# Security

## Reporting a vulnerability

Please report vulnerabilities privately via GitHub's **"Report a vulnerability"** (Security → Advisories) on this repository. Do not open public issues for security problems. <!-- Add a security contact e-mail / security.txt once a public mailbox is configured (src/config/site.ts). -->

## Security model

The site is **static**: HTML, CSS, JS and images generated at build time and served by Cloudflare Workers Static Assets. The only server-side code is the contact form endpoint `POST /api/contact` (`worker/`), which validates a submission and forwards it by e-mail to the owner; its threat model and controls (origin check, size cap, rate limits, header-injection guards, honeypot, no storage or content logging, send restricted to one sender and one recipient) are in [docs/contact-form.md](docs/contact-form.md). There is no database, authentication or published user-generated content. Repository content (MDX, configuration) is treated as **trusted editorial input** that passes code review — it is compiled at build time, never fetched or evaluated from remote sources at runtime.

## HTTP security headers

Set by the platform via [`public/_headers`](public/_headers) (copied to `dist/_headers`) for all static assets. Responses of the Worker (`/api/*`) set their own headers (`Cache-Control: no-store`, `nosniff`, `Content-Security-Policy: default-src 'none'`). HTML `<meta>` tags are **not** a substitute: `frame-ancestors`, HSTS and most other headers only work as real response headers.

| Header                                            | Value / intent                                                                                                                                                                                                                                                            |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Content-Security-Policy`                         | `default-src 'self'`; `script-src 'self' 'wasm-unsafe-eval'` (Pagefind uses WebAssembly); `style-src 'self' 'unsafe-inline'`; `img-src 'self' data:`; `object-src 'none'`; `base-uri 'self'`; `form-action 'self'`; `frame-ancestors 'none'`; `upgrade-insecure-requests` |
| `Strict-Transport-Security`                       | `max-age=31536000` (no `includeSubDomains`/`preload` until all subdomains are HTTPS-only — see docs/deployment.md)                                                                                                                                                        |
| `X-Content-Type-Options`                          | `nosniff`                                                                                                                                                                                                                                                                 |
| `Referrer-Policy`                                 | `strict-origin-when-cross-origin`                                                                                                                                                                                                                                         |
| `Permissions-Policy`                              | camera, microphone, geolocation, payment, USB, sensors, topics … disabled                                                                                                                                                                                                 |
| `Cross-Origin-Opener-Policy` / `-Resource-Policy` | `same-origin`                                                                                                                                                                                                                                                             |
| `X-Frame-Options`                                 | `DENY` (legacy browsers; CSP `frame-ancestors` is authoritative)                                                                                                                                                                                                          |

**Why `style-src 'unsafe-inline'`:** Shiki syntax highlighting emits per-token `style` attributes, and Mermaid injects `<style>` into generated SVG. Style injection is far less dangerous than script injection, and no untrusted content is rendered. Scripts remain strictly `'self'` — there are no inline scripts (enforced by `tests/dist`), the theme bootstrap is an external file (`public/theme-init.js`), and JSON-LD is a non-executable data block.

HTTPS: Cloudflare "Always Use HTTPS" + HSTS (see docs/deployment.md).

## Rendering decisions

- **MDX** is compiled at build time from reviewed repository files. Components may not use `set:html` (ESLint rule); the only exception is JSON-LD serialization, which escapes `<`, `>` and `&`.
- **Mermaid** runs client-side with `securityLevel: 'strict'` (no HTML labels, no click callbacks, DOMPurify sanitization), is loaded only on pages containing a diagram and only when it nears the viewport.
- **Search** (Pagefind) runs entirely in the browser; excerpts are rendered with DOM text nodes, not `innerHTML`.
- **External links** use `rel="noopener noreferrer"`; the external blog (AgenticStack) is a plain link (no third-party scripts).
- **No cookies, analytics or third-party requests.** The theme preference is stored in `localStorage` only.

## Supply chain

- `pnpm install --frozen-lockfile` in CI; lockfile is reviewed in PRs.
- Install scripts are blocked except for an allowlist (`pnpm-workspace.yaml › onlyBuiltDependencies`).
- Vulnerable transitive dependencies are pinned via `overrides` with a comment referencing the advisory.
- GitHub Actions are pinned to full commit SHAs; workflows use `permissions: contents: read` by default; checkouts use `persist-credentials: false`.
- CI: `pnpm audit` (prod: high+, all: critical), gitleaks secret scanning, GitHub dependency review on PRs.
- Release: CycloneDX SBOM (`sbom.cdx.json`) generated and archived with the build artifact.
- Dependabot (npm + actions) with a 7-day cooldown and grouped PRs; CODEOWNERS requires owner review.
- Deployment secrets exist only in the protected `production`/`preview` GitHub environments, never in the repository or browser bundles. No `PUBLIC_*` variable may hold a secret.

## Manual follow-ups (repository settings)

Enable on GitHub: branch protection for `main` (required checks: CI jobs, CODEOWNERS review), secret scanning + push protection, Dependabot alerts, private vulnerability reporting, and required reviewers on the `production` environment.
