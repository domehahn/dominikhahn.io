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

## Success stories (project frontmatter)

The `projects` collection is shown as **Success Stories** at `/success-stories` (`/en/success-stories`). Nothing is published until an entry has `draft: false`; until then the page shows an empty state and the homepage section is hidden.

Required: `title`, `slug`, `description`, `status` (`concept` · `research` · `development` · `beta` · `active` · `stable` · `completed` · `archived`), `category` (`src/config/taxonomy.ts`), `draft`, `language`.

Story fields (rendered as Challenge / Solution / Outcome cards and in the sidebar):

| Field             | Notes                                                                                                     |
| ----------------- | --------------------------------------------------------------------------------------------------------- |
| `client.industry` | required when `client` is set, e.g. `Finanzdienstleistung`                                                |
| `client.name`     | only with the client's permission; leave out to stay anonymized                                           |
| `engagement`      | `client` (DH Agentic Consulting client project) · `employer` (work as an employee) · `own`; default `own` |
| `challenge`       | initial situation                                                                                         |
| `solution`        | what was built or changed                                                                                 |
| `results`         | list of verifiable outcomes; no estimated metrics                                                         |
| `testimonial`     | `{ quote, author, role?, approved: true }`, only with written approval of the quoted person               |

Other optional fields: `subtitle`, `summary`, `visibility` (`private` entries are never rendered), `featured`, `order`, `technologies`, `highlights`, `logo`/`logoAlt`, `coverImage`/`coverImageAlt`, `gallery`, `websiteUrl`, `repositoryUrl` (public repos only), `documentationUrl`, `startDate`, `lastUpdated`, `version`, `independentBrand`, `translationKey`, `seo`.

Example:

```yaml
title: 'DevSecOps-Plattform für ein Großunternehmen'
slug: devsecops-plattform
description: 'Reproduzierbare Kubernetes-Plattform und abgesicherte CI/CD-Pipelines.'
status: completed
category: devsecops
technologies: [Kubernetes, Terraform, GitLab CI/CD]
client:
  industry: 'Versicherung'
engagement: client
challenge: '…'
solution: '…'
results: ['…', '…']
featured: true
draft: false
language: de
translationKey: story-devsecops-platform
```

The draft entries in `src/content/projects/de` (own products such as Enterprise SDD, plus SQUORA and dominikhahn.io) stay unpublished.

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
