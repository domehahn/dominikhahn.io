# Deployment (Cloudflare Workers Static Assets)

The site is deployed as **static assets** plus one small Worker script (`worker/index.ts`) that handles only `/api/*`, i.e. the contact form ([contact-form.md](contact-form.md)). All page requests are served by the asset layer without running Worker code. This follows Cloudflare's current recommendation for static Astro sites ([Astro on Workers](https://developers.cloudflare.com/workers/framework-guides/web-apps/astro/), [Static Assets](https://developers.cloudflare.com/workers/static-assets/)).

> Nothing in this repository deploys or changes DNS by itself. Production deployment requires the steps below to be done deliberately by the owner.

## Configuration

| File                            | Purpose                                                                                                                                         |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `wrangler.jsonc`                | Worker name `dominikhahn-io`, `assets.directory: ./dist`, `not_found_handling: 404-page`, `html_handling: auto-trailing-slash`, preview URLs on |
| `worker/index.ts`               | Contact form endpoint `POST /api/contact` (Email Service + rate-limit bindings, see contact-form.md)                                            |
| `public/_headers`               | Security + cache headers (copied to `dist/_headers`)                                                                                            |
| `.github/workflows/ci.yml`      | PR validation; optional preview upload                                                                                                          |
| `.github/workflows/release.yml` | Tag/manual release: build, tests, SBOM, readiness gate, deploy                                                                                  |

### Environment variables

| Name                         | Where                      | Purpose                                                                                                                          |
| ---------------------------- | -------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `SITE_URL`                   | build                      | Canonical origin (default `https://dominikhahn.io`). Set for preview builds if previews should carry their own canonical/robots. |
| `SHOW_DRAFTS`                | local build only           | `true` includes drafts — never in CI release builds                                                                              |
| `CLOUDFLARE_API_TOKEN`       | GitHub environment secret  | API token with **Account › Workers Scripts › Edit** (nothing else)                                                               |
| `CLOUDFLARE_ACCOUNT_ID`      | GitHub environment secret  | Cloudflare account ID                                                                                                            |
| `CLOUDFLARE_DEPLOY_ENABLED`  | GitHub repository variable | `true` enables the production deploy job                                                                                         |
| `CLOUDFLARE_PREVIEW_ENABLED` | GitHub repository variable | `true` enables PR preview uploads                                                                                                |

## One-time setup

1. Cloudflare: create an API token (template "Edit Cloudflare Workers", restrict to the account).
2. GitHub → Settings → Environments: create `production` (required reviewer: owner; deployment branches/tags: `v*` tags and `main`) and `preview`. Add both secrets to each environment.
3. GitHub → Settings → Variables: set `CLOUDFLARE_DEPLOY_ENABLED=true` (and optionally `CLOUDFLARE_PREVIEW_ENABLED=true`).
4. Contact form: verify the destination address and onboard the domain for Email Sending (see contact-form.md › One-time owner setup).
5. Complete the legal configuration until `pnpm check:production` passes (see legal-configuration.md). The release workflow refuses to deploy otherwise.

## Manual deployment (local)

```sh
pnpm install --frozen-lockfile
pnpm ci                       # full validation
pnpm check:production         # must pass
pnpm exec wrangler login      # interactive, once
pnpm exec wrangler deploy     # uploads dist/ as a new version and activates it
```

## Maintenance mode

Takes the whole site offline without touching DNS, the custom domain or any Cloudflare setting.

- `wrangler.jsonc › vars.MAINTENANCE_MODE: "true"` → the Worker answers every path (pages, assets, `/api/*`, `robots.txt`) with `503`, `Retry-After`, `X-Robots-Tag: noindex` and a short neutral notice (`worker/maintenance.ts`). Nothing else is served.
- `"false"` → normal operation; the Worker hands every request except `/api/*` to the asset layer unchanged.
- `run_worker_first: true` is required for this; e2e tests run with `--var MAINTENANCE_MODE:false` so they test the normal site through the same Worker.
- Switching either way takes effect only after `wrangler deploy`. Current state: **on** since 2026-12-22 (owner decision).

## Preview workflow

- Locally: `pnpm build && pnpm preview` (wrangler dev — real routing, 404 handling and headers).
- Per PR (if enabled): `wrangler versions upload --preview-alias pr-<number>` creates a preview URL `https://pr-<n>-dominikhahn-io.<subdomain>.workers.dev` without changing production traffic. `robots.txt` on non-production origins disallows indexing only if the preview build sets `SITE_URL` to the preview origin; otherwise canonical URLs point to production (which also prevents duplicate indexing).

## Production workflow

1. Merge to `main` (CI green, CODEOWNERS review).
2. Tag a release: `git tag v1.0.0 && git push origin v1.0.0` (or run the Release workflow manually).
3. The workflow builds, re-runs all checks, generates the SBOM, runs the readiness gate and waits for approval on the `production` environment, then runs `wrangler deploy`.

## Custom domain and DNS (owner action — do not automate without authorization)

1. Add the zone `dominikhahn.io` to Cloudflare (nameservers at the registrar → Cloudflare).
2. Workers & Pages → `dominikhahn-io` → Settings → Domains & Routes → **Add custom domain** `dominikhahn.io` (Cloudflare creates the DNS record and certificate). Alternatively uncomment the `routes` entry with `custom_domain: true` in `wrangler.jsonc`.
3. `www.dominikhahn.io`: add a proxied DNS record (e.g. `AAAA www 100::`) and a **Redirect Rule** `www.dominikhahn.io/*` → `https://dominikhahn.io/${1}` (301, preserve query string). The canonical host is the apex domain.
4. SSL/TLS: mode **Full (strict)**; enable **Always Use HTTPS**; minimum TLS 1.2.
5. HSTS is sent by `_headers` (`max-age=31536000`). Add `includeSubDomains` only once every subdomain is HTTPS-only; consider `preload` only after that has been stable — preload is hard to undo.
6. Optional: disable the `workers.dev` route for production once the custom domain works (`"workers_dev": false`).

## Caching

- `/_astro/*` (content-hashed): `public, max-age=31536000, immutable`.
- HTML: Cloudflare default for static assets (`max-age=0, must-revalidate` with ETag) — new deployments are visible immediately.
- `/pagefind/*`, `/theme-init.js`: 1 hour, revalidated. Images in the root: 1 day.

## Rollback

- Dashboard: Workers & Pages → `dominikhahn-io` → Deployments → select a previous version → **Rollback**.
- CLI: `pnpm exec wrangler deployments list` then `pnpm exec wrangler rollback <version-id>`.
- Every release artifact (`dist/` + SBOM) is retained for 90 days in the GitHub Actions run and can be redeployed with `wrangler deploy`.
