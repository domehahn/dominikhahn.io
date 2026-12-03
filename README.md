# dominikhahn.io

Personal brand, consulting and technology portfolio of **Dominik Hahn · DH Agentic Consulting** — _Next Level Solutions_.

Static site built with Astro 7, TypeScript (strict), Tailwind CSS 4 and MDX. German is the default language (`/`), English lives under `/en`. No database, no CMS, no tracking. Deployed as static assets on Cloudflare Workers, plus a small Worker endpoint for the contact form ([docs/contact-form.md](docs/contact-form.md)).

## Quick start

```sh
corepack enable          # provides the pinned pnpm version
pnpm install
pnpm dev                 # http://localhost:4321 (drafts visible)
```

| Command                 | Purpose                                                                  |
| ----------------------- | ------------------------------------------------------------------------ |
| `pnpm dev`              | Dev server with hot reload; drafts are shown with a badge                |
| `pnpm build`            | Production build into `dist/` + Pagefind search index (drafts excluded)  |
| `pnpm preview`          | Serve `dist/` with `wrangler dev` (real Cloudflare routing, `_headers`)  |
| `pnpm lint` / `format`  | ESLint / Prettier                                                        |
| `pnpm typecheck`        | `astro check` (strict TypeScript, Astro + MDX)                           |
| `pnpm validate:content` | Content schemas (`astro sync`) + integrity tests (references, languages) |
| `pnpm test`             | Unit + content tests (Vitest)                                            |
| `pnpm test:dist`        | Checks the build: drafts, metadata, broken links, sitemap, CSP           |
| `pnpm test:e2e`         | Playwright + axe-core against `dist/` (needs `pnpm build` first)         |
| `pnpm new project …`    | Scaffold a project page as draft (see content docs)                      |
| `pnpm check:production` | Fails while mandatory legal/contact configuration is missing             |
| `pnpm ci`               | Everything CI runs, in order                                             |

Locally installed Chrome can be used for E2E tests: `CHROME_PATH=/path/to/chrome pnpm test:e2e`.

## Repository structure

```
assets/brand/originals/   Supplied logo files (authoritative, unmodified)
content-templates/        Project template used by `pnpm new project`
docs/                     Architecture, branding, content, deployment, legal docs
public/                   Static files: _headers, favicons, theme-init.js, OG image
scripts/                  Brand asset derivation, content scaffolding, readiness check
src/assets/brand/         Web-ready logo variants (derived losslessly)
src/components/           UI, layout, SEO, project and MDX components
src/config/               Site, legal, profile, services, taxonomy — edit content here
src/content/projects/{de,en}/   Success stories as MDX (the blog is external: agenticstack.eu)
src/i18n/                 UI strings and locale routing helpers
src/pages/                Routes (thin wrappers) — German at root, English under /en
src/views/                Page implementations shared by both languages
src/styles/               Design tokens, global styles, article typography
tests/{unit,content,dist,e2e}/
```

## Documentation

- [docs/architecture.md](docs/architecture.md) — structure, routing, i18n, search, rendering decisions
- [docs/branding.md](docs/branding.md) — logo usage, design tokens, contrast, themes
- [docs/content-authoring.md](docs/content-authoring.md) — writing success stories
- [docs/deployment.md](docs/deployment.md) — Cloudflare setup, environments, DNS, rollback, caching
- [docs/legal-configuration.md](docs/legal-configuration.md) — Impressum/Datenschutz configuration and go-live gate
- [SECURITY.md](SECURITY.md) — security model, headers, supply chain, reporting
- [AGENTS.md](AGENTS.md) — engineering rules (single source of truth for humans and AI agents)

## Status

Not production-ready until `pnpm check:production` passes: legal data (address, phone, e-mail, …), the public contact e-mail and the owner's review of profile and legal texts are still missing. See [docs/legal-configuration.md](docs/legal-configuration.md).
