# Architecture

## Overview

```mermaid
flowchart LR
  C[src/content MDX] --> B[Astro build]
  CFG[src/config/*.ts] --> B
  B --> D[dist/ static files]
  D --> P[Pagefind index]
  D --> W[Cloudflare Workers Static Assets]
  H[public/_headers] --> W
```

- **Static output** (`output: 'static'`, `build.format: 'file'`, `trailingSlash: 'never'`): `/about` is `about.html`. Cloudflare `html_handling: auto-trailing-slash` serves it without a slash and redirects `/about/`.
- **No runtime compute.** Wrangler deploys assets only (no `main` script). A future server feature (e.g. contact form) must be isolated in its own Worker route and documented in SECURITY.md.
- **Hydration:** no UI framework islands. A few small, bundled vanilla TS modules: header (theme, mobile menu), search dialog, project filters, article enhancements (copy buttons, table wrappers, anchors, lazy Mermaid), share copy-link. React was not needed.

## Internationalisation

- Astro i18n: `defaultLocale: 'de'`, `locales: ['de','en']`, `prefixDefaultLocale: false`.
- Pages are implemented once in `src/views/*.astro` with a `lang` prop; `src/pages/**` (German) and `src/pages/en/**` (English) are thin wrappers.
- UI strings: `src/i18n/ui.ts` (the English dictionary is typed against the German keys — missing keys fail type checking).
- Content: `src/content/<collection>/<lang>/…`. Translations are linked by a shared `translationKey`; the language switcher and `hreflang` only point to an existing translation, otherwise to the other language's section/home page. Untranslated content is simply absent in the other language (no placeholder copies).
- Legal pages exist in German only (legally binding version); English navigation links to them, labelled "(German)".

**Adding a language** (e.g. `fr`): add it to `astro.config.mjs › i18n.locales` and sitemap locales, `src/config/site.ts › locales`/`Locale`, add a dictionary in `src/i18n/ui.ts`, extend the `language` enum in `src/content.config.ts`, create `src/pages/fr/**` wrappers (copy `src/pages/en`), extend `localizePath`/`otherLocale` (currently two-language), and add a header switcher menu instead of the single toggle link.

## Content collections

Defined in `src/content.config.ts` (glob loader, Zod schemas from `astro/zod`). Entry IDs keep the language folder (`de/my-post`), the public slug comes from frontmatter `slug`. Validation:

1. Zod schema at build/sync time (types, enums, URL formats, cross-field rules like `coverImageAlt` required with `coverImage`).
2. `tests/content` — language folders, unique slugs, cross references, no `TODO` in published entries.
3. `tests/dist` — output-level guarantees (drafts absent, links resolve, metadata complete).

Draft handling: `src/lib/drafts.ts` — drafts are visible in `astro dev` or with `SHOW_DRAFTS=true`, never in production builds (verified by tests and the release workflow).

## Search

[Pagefind](https://pagefind.app/) indexes `dist/` after the Astro build (`data-pagefind-body` marks indexable content; listings and legal pages are excluded). The index is split per `<html lang>`, so German pages search German content. The UI (`src/components/layout/SearchDialog.astro`) is a native `<dialog>` with a combobox/listbox pattern, keyboard navigation (↑ ↓ Enter Esc, Ctrl/⌘+K, `/`) and highlighted excerpts.

## SEO

`src/components/seo/Head.astro`: title, description, canonical (production origin, configurable via `SITE_URL`), `hreflang` + `x-default`, Open Graph/Twitter, JSON-LD graph (`WebSite`, `Person`, plus per-page `BlogPosting`, `Blog`, `BreadcrumbList`, `SoftwareApplication`, `Service`, `ProfilePage`). No ratings, reviews, addresses or `ProfessionalService` are emitted until real data exists. Sitemap via `@astrojs/sitemap` (with i18n alternates), RSS per language (`/rss.xml`, `/en/rss.xml`), `robots.txt` disallows everything on non-production origins.

## Performance

Static HTML, less than 10 KB (uncompressed) of first-party JS per page (+ Mermaid lazily, only for diagrams), self-hosted variable fonts (latin subsets loaded via `unicode-range`), responsive AVIF/WebP logos, lazy images below the fold, no third-party requests, immutable caching for hashed `/_astro/*` assets.
