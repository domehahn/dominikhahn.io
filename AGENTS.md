# Engineering rules

Single source of truth for everyone changing this repository — humans and AI agents. Keep it short.

## Stack and commands

Astro 7 (static output), TypeScript strict, Tailwind CSS 4, MDX, Pagefind, pnpm. Node ≥ 22.12.
Before pushing: `pnpm ci` (or at least `pnpm lint && pnpm typecheck && pnpm validate:content && pnpm test && pnpm build && pnpm test:dist`).

## Content integrity (non-negotiable)

- Never invent facts about Dominik Hahn or DH Agentic Consulting: no employers, job history, degrees, certifications, clients, testimonials, metrics or achievements.
- Never invent legal data (address, phone, tax/VAT IDs, register entries). Missing values stay `null` in `src/config/legal.ts`.
- Never describe product capabilities that are not published by the product itself (e.g. SQUORA → https://squora.de/). Keep SQUORA's own brand; don't apply DH branding to it.
- Unverified content is `draft: true`. Published content must not contain `TODO`.
- Don't publish machine translations as finished content; add a translation only when it is complete.
- No generated portraits, stock photos or fake social profiles.

## Code

- Static first. Any server-side code needs an explicit, documented justification.
- Colors only via semantic tokens (`src/styles/tokens.css` → Tailwind `bg-bg`, `text-fg`, `text-accent`, …). No raw hex in components.
- Both themes are first-class: check light and dark, 375 px and desktop for every visual change.
- No inline `<script>` (CSP `script-src 'self'`). Use Astro `<script>` blocks (bundled) or files in `public/`.
- No `set:html` except serialized JSON-LD in `Head.astro`. No `innerHTML` with untrusted data.
- No third-party scripts, fonts, analytics or embeds. External links: `rel="noopener noreferrer"`.
- Accessibility: semantic HTML, one `h1` per page, labelled controls, visible focus, keyboard support, `prefers-reduced-motion`.
- Pages live in `src/views/*` and take `lang`; `src/pages/**` and `src/pages/en/**` are thin wrappers.
- UI text goes into `src/i18n/ui.ts` (typed — both languages must define every key).

## Security and supply chain

- Pin GitHub Actions to commit SHAs; keep workflow `permissions` minimal.
- Never commit secrets. Deployment credentials exist only as GitHub environment secrets.
- Only packages listed in `pnpm-workspace.yaml › onlyBuiltDependencies` may run install scripts.
- Security headers live in `public/_headers`; update `tests/dist` and `SECURITY.md` when changing them.

## Never without explicit owner approval

Production deployments, DNS or custom-domain changes, enabling HSTS preload, adding tracking/cookies, publishing drafts.
