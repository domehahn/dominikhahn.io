/**
 * Project taxonomy. Add a category or status here (slug + labels) and it becomes valid in
 * project frontmatter and appears in the filters. No other code changes required.
 */
export const projectCategories = {
  product: { de: 'Produkt', en: 'Product' },
  'open-source': { de: 'Open Source', en: 'Open Source' },
  'agentic-ai': { de: 'Agentic AI', en: 'Agentic AI' },
  'software-engineering': { de: 'Software Engineering', en: 'Software Engineering' },
  'software-architecture': { de: 'Softwarearchitektur & Modernisierung', en: 'Software architecture & modernization' },
  devsecops: { de: 'DevSecOps', en: 'DevSecOps' },
  infrastructure: { de: 'Infrastruktur & GitOps', en: 'Infrastructure & GitOps' },
  tooling: { de: 'Engineering-Tools', en: 'Engineering Tools' },
  website: { de: 'Website', en: 'Website' },
} as const satisfies Record<string, { de: string; en: string }>;

export type ProjectCategory = keyof typeof projectCategories;
export const projectCategoryKeys = Object.keys(projectCategories) as [ProjectCategory, ...ProjectCategory[]];

export const projectStatuses = {
  concept: { de: 'Konzept', en: 'Concept' },
  research: { de: 'Forschung', en: 'Research' },
  development: { de: 'In Entwicklung', en: 'In development' },
  beta: { de: 'Beta', en: 'Beta' },
  active: { de: 'Aktiv', en: 'Active' },
  stable: { de: 'Stabil', en: 'Stable' },
  completed: { de: 'Abgeschlossen', en: 'Completed' },
  archived: { de: 'Archiviert', en: 'Archived' },
} as const satisfies Record<string, { de: string; en: string }>;

export type ProjectStatus = keyof typeof projectStatuses;
export const projectStatusKeys = Object.keys(projectStatuses) as [ProjectStatus, ...ProjectStatus[]];

/** Turns a free-form tag or technology into a URL slug. */
export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9+#.]+/g, '-')
    .replace(/[+]/g, 'plus')
    .replace(/#/g, 'sharp')
    .replace(/\./g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}
