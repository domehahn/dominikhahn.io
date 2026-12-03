# Content authoring

All content is MDX in Git and goes through pull requests and CI. No CMS.

**Blog:** technical articles are published on [AgenticStack](https://www.agenticstack.eu/blog) (separate repository `domehahn/agenticstack`). This site has no internal blog; the main navigation and the homepage link there (`src/config/site.ts › blog`).

```
src/content/
  projects/de/*.mdx projects/en/*.mdx
content-templates/  templates used by the scaffolding script
```

## Scaffolding (always creates drafts)

```sh
pnpm new project --lang de --title "Mein Projekt" [--category open-source]
```

Then: `pnpm dev`, write, set `draft: false` when ready, open a PR. CI validates schema and the build.

## Project frontmatter

`title`, `slug`, `description`, `status` (`concept` · `research` · `development` · `beta` · `active` · `stable` · `archived`), `category` (`src/config/taxonomy.ts`), `draft`, `language` are required. Optional: `subtitle`, `summary`, `visibility` (`private` entries are never rendered — but keep confidential details out of the repo anyway), `featured`, `order`, `technologies`, `highlights`, `logo`/`logoAlt`, `coverImage`/`coverImageAlt`, `gallery`, `websiteUrl`, `repositoryUrl` (public repos only), `documentationUrl`, `startDate`, `lastUpdated`, `version`, `independentBrand`, `translationKey`, `seo`.

The draft projects in `src/content/projects/de` (Enterprise SDD, AI Agent Communication Kit, …) are placeholders: fill in verified details, then set `draft: false`.

## MDX components

Import from `~/components/mdx/…`:

| Component             | Use                                                                               |
| --------------------- | --------------------------------------------------------------------------------- |
| `Callout`             | `type="info" \| "tip" \| "warning" \| "security"`, optional `title`               |
| `ArchitectureDiagram` | Figure with title/caption around a ` ```mermaid ` block or a static image (`src`) |
| `TechStack`           | Grouped technology chips                                                          |
| `FeatureList`         | Feature grid (`items: {title, text}[]`)                                           |
| `Screenshot`          | Optimised image with optional browser frame and caption                           |
| `Timeline`            | Dated milestones                                                                  |
| `ReleaseNotes`        | Versioned change list                                                             |
| `RepoInfo`            | Static repository card (no API calls)                                             |
| `ExternalProductLink` | Prominent link to an external product site                                        |

Code fences get Shiki highlighting (light/dark), a language label, a copy button and horizontal scrolling on small screens. Tables are wrapped in a keyboard-scrollable region. Mermaid fences render client-side (strict mode). Headings get anchor links and feed the table of contents.

## Rules

See [AGENTS.md](../AGENTS.md#content-integrity-non-negotiable): no invented facts, no TODOs in published content, no unfinished translations.
