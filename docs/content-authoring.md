# Content authoring

All content is MDX in Git and goes through pull requests and CI. No CMS.

```
src/content/
  blog/de/*.mdx    blog/en/*.mdx
  projects/de/*.mdx projects/en/*.mdx
content-templates/  templates used by the scaffolding script
```

## Scaffolding (always creates drafts)

```sh
pnpm new post    --lang de --title "Titel des Artikels" --template tutorial [--category devsecops]
pnpm new post    --lang en --title "Article title" --template architecture-deep-dive
pnpm new series  --lang de --series "GitOps in der Praxis" --titles "Grundlagen|Argo CD|Policies" [--category gitops]
pnpm new update  --lang de --project dominikhahn-io --title "Website: Update Dezember"
pnpm new project --lang de --title "Mein Projekt" [--category open-source]
```

Templates (`--template`): `tutorial`, `project-announcement`, `architecture-deep-dive`, `security-analysis`, `release-announcement`, `engineering-retrospective`, `research-article`.

Then: `pnpm dev`, write, set `draft: false` when ready, open a PR. CI validates schema, references and the build.

## Blog frontmatter

| Field                                         | Required | Notes                                                                                                                         |
| --------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `title`, `slug`, `description`                | ✓        | `slug` kebab-case; description 20–200 chars                                                                                   |
| `publishedAt`                                 | ✓        | `YYYY-MM-DD`; `updatedAt` optional                                                                                            |
| `category`                                    | ✓        | one of `src/config/taxonomy.ts › blogCategories` (add new categories there)                                                   |
| `language`                                    | ✓        | must match the folder                                                                                                         |
| `draft`                                       | ✓        | explicit `true`/`false` — no default on purpose                                                                               |
| `excerpt`, `author`, `tags`, `featured`       |          | `author` defaults to Dominik Hahn                                                                                             |
| `series` + `seriesOrder`                      |          | adds series navigation                                                                                                        |
| `relatedProjects`                             |          | project slugs of the same language; posts with category `project-updates` appear as "Development updates" on the project page |
| `coverImage` + `coverImageAlt`                |          | image path relative to the MDX file (e.g. `./cover.png` in a folder next to it, or `~/assets/...`); alt text required         |
| `canonicalUrl`                                |          | when the article was first published elsewhere                                                                                |
| `translationKey`                              |          | same value in the de and en file links translations                                                                           |
| `seo.title`, `seo.description`, `seo.noindex` |          | overrides                                                                                                                     |

## Project frontmatter

`title`, `slug`, `description`, `status` (`concept` · `research` · `development` · `beta` · `active` · `stable` · `archived`), `category` (`src/config/taxonomy.ts`), `draft`, `language` are required. Optional: `subtitle`, `summary`, `visibility` (`private` entries are never rendered — but keep confidential details out of the repo anyway), `featured`, `order`, `technologies`, `highlights`, `logo`/`logoAlt`, `coverImage`/`coverImageAlt`, `gallery`, `websiteUrl`, `repositoryUrl` (public repos only), `documentationUrl`, `startDate`, `lastUpdated`, `version`, `relatedArticles`, `independentBrand`, `translationKey`, `seo`.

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
