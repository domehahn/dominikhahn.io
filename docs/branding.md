# Branding

## Logo assets

The supplied DH logos are authoritative. Originals are stored unmodified in `assets/brand/originals/`. `pnpm brand:derive` (`scripts/derive-brand-assets.mjs`) produces web assets using **lossless operations only** — trimming transparent margins, cropping and resizing. Colors, shapes and proportions are never changed. Derived files are committed; Astro then generates AVIF/WebP/PNG at the needed sizes.

Every lockup was supplied as a matched pair with a transparent background: `-light` (navy lettering, for the light theme) and `-dark` (white lettering, for the dark theme). Supplied 2026-12-06; they replace the earlier logo set.

| Supplied file (`assets/brand/originals/`)  | Derived (`src/assets/brand/`)      | Used for                                                    |
| ------------------------------------------ | ---------------------------------- | ----------------------------------------------------------- |
| `dh-wordmark-{light,dark}.png`             | `logo-horizontal-{light,dark}.png` | Header (≥ 640 px)                                           |
| `dh-brand-full-{light,dark}.png`           | `logo-full-{light,dark}.png`       | Footer; dark variant also in `public/og-default.png`        |
| `dh-brand-stacked-{light,dark}.png`        | `logo-stacked-{light,dark}.png`    | About page (competencies card)                              |
| `dh-symbol-{light,dark}.png`               | `symbol-{light,dark}.png`          | Mobile header; light variant for favicons and touch icons   |
| `dh-next-level-solutions-{light,dark}.png` | `logo-nls-{light,dark}.png`        | Reserve (available as `<Logo variant="nls">`, not used yet) |

Both theme variants are rendered; CSS (`.logo-light` / `.logo-dark`) shows the matching one, so switching themes never reloads images.

**Missing assets (documented placeholders):**

- Vector (SVG) versions of the logos — the supplied files are raster PNGs. An SVG master would give sharper rendering at small sizes and smaller files.
- No portrait photo is used; add one only if a real, authorized image is supplied (`src/config/profile.ts › photo`).

## Own products

SQUORA is an independent app with its own brand and website. It is shown with its own name only, never with DH logos. Projects with `poweredByDh: true` (owner-confirmed) carry the text line "Powered by DH Agentic Consulting" on the home spotlight, the project page and in the footer.

## Design tokens

All colors are semantic CSS variables in `src/styles/tokens.css`, exposed to Tailwind in `src/styles/global.css` (`bg-bg`, `bg-bg-subtle`, `bg-surface`, `text-fg`, `text-fg-muted`, `text-fg-subtle`, `border-line`, `text-accent`, `bg-accent`, `text-on-accent`, …). Components never use raw hex values.

| Token              | Light     | Dark      | Notes                                                                            |
| ------------------ | --------- | --------- | -------------------------------------------------------------------------------- |
| `--bg`             | `#FFFFFF` | `#05090F` |                                                                                  |
| `--bg-subtle`      | `#F5F8FC` | `#0B1420` |                                                                                  |
| `--surface-raised` | `#F5F8FC` | `#101C29` |                                                                                  |
| `--fg`             | `#0B1420` | `#F8FAFC` | 18.5:1 / 19.1:1                                                                  |
| `--fg-muted`       | `#475569` | `#A6B5C5` | 7.6:1 / 9.5:1                                                                    |
| `--fg-subtle`      | `#5B6B7B` | `#7A8A9A` | 5.5:1 / 5.6:1                                                                    |
| `--line`           | `#DCE5EE` | `#243443` | decorative borders                                                               |
| `--accent`         | `#00748A` | `#00D9F5` | accessible darker cyan for light mode: 5.4:1 on white; brand cyan 11.6:1 on dark |
| `--accent-2`       | `#0063D1` | `#0095FF` | brand blue                                                                       |
| `--on-accent`      | `#FFFFFF` | `#05090F` | text on accent buttons                                                           |

The dark palette follows the brief exactly; light-mode cyan/blue were darkened from the light logo variants (`#00A8A8` teal, `#0080F8` blue) to reach WCAG AA for text. Contrast is asserted in `tests/unit/contrast.test.ts` and checked by axe-core on rendered pages in both themes.

## Typography

Self-hosted variable fonts (Fontsource): **Space Grotesk** (headings — geometric, technical), **Inter** (body), **JetBrains Mono** (code, labels, metadata).

## Visual language

Subtle technical grid backgrounds (masked), thin borders, generous whitespace, cyan used sparingly for emphasis, an SVG architecture diagram (orchestrator, agents, MCP, policy, CI/CD, GitOps) instead of stock imagery. Motion is limited to a slow dash animation in the hero diagram and is removed under `prefers-reduced-motion`.

## Themes

`public/theme-init.js` runs synchronously in `<head>`: stored choice (`localStorage.theme`) → else `prefers-color-scheme`. This prevents a flash of the wrong theme. The toggle persists the choice; without a stored choice the site follows OS changes live. Code blocks use Shiki dual themes (`github-light-high-contrast` / `github-dark-dimmed`), Mermaid re-renders with a matching theme on toggle.

## Third-party marks

The only third-party mark on the site is the **GitHub mark** (Octicons `mark-github`, MIT) in `src/components/ui/GitHubIcon.astro`. It is used only to link to the owner's GitHub profile, as GitHub's logo guidelines permit, and takes the current text colour. All other icons come from Lucide.
