/**
 * Configurable blog categories and project taxonomy.
 * Add a category here (slug + labels) and it becomes valid in content frontmatter,
 * gets a category page and appears in filters. No other code changes required.
 */
export const blogCategories = {
  'agentic-ai': { de: 'Agentic AI', en: 'Agentic AI' },
  'artificial-intelligence': { de: 'Künstliche Intelligenz', en: 'Artificial Intelligence' },
  devsecops: { de: 'DevSecOps', en: 'DevSecOps' },
  'software-engineering': { de: 'Software Engineering', en: 'Software Engineering' },
  'cloud-native': { de: 'Cloud Native', en: 'Cloud Native' },
  kubernetes: { de: 'Kubernetes', en: 'Kubernetes' },
  gitops: { de: 'GitOps', en: 'GitOps' },
  cybersecurity: { de: 'Cybersecurity', en: 'Cybersecurity' },
  'software-architecture': { de: 'Softwarearchitektur', en: 'Software Architecture' },
  'project-updates': { de: 'Projekt-Updates', en: 'Project Updates' },
  'open-source': { de: 'Open Source', en: 'Open Source' },
  'digital-innovation': { de: 'Digitale Innovation', en: 'Digital Innovation' },
} as const satisfies Record<string, { de: string; en: string }>;

export type BlogCategory = keyof typeof blogCategories;
export const blogCategoryKeys = Object.keys(blogCategories) as [BlogCategory, ...BlogCategory[]];

export const projectCategories = {
  product: { de: 'Produkt', en: 'Product' },
  'open-source': { de: 'Open Source', en: 'Open Source' },
  'agentic-ai': { de: 'Agentic AI', en: 'Agentic AI' },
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
