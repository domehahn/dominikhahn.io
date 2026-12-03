/**
 * Personal profile shown on /about. Edit freely — this is the single place for profile content.
 *
 * Rules (see AGENTS.md): no invented employers, job history, degrees, certifications or achievements.
 * `basis` distinguishes WHY a competency is listed:
 *   - 'service'    offered as a service (see src/config/services.ts)
 *   - 'experience' verified professional experience (owner-confirmed only)
 *   - 'project'    demonstrated in a published project
 *   - 'interest'   personal/technical interest, currently explored
 * Everything below is a DRAFT derived from the site brief and must be confirmed by the owner.
 */
import type { Locale } from './site';

type L = Record<Locale, string>;

export type CompetencyBasis = 'service' | 'experience' | 'project' | 'interest';

export interface Competency {
  label: L;
  basis: CompetencyBasis;
}

export const profile = {
  /** Set to true after the owner reviewed all texts on this page. */
  reviewed: false,
  /** Path to an authorized portrait in src/assets — null renders no photo (never use generated portraits). */
  photo: null as null | { src: string; alt: L },
  headline: {
    de: 'Technologie, die trägt — vom Konzept bis zum Betrieb.',
    en: 'Technology that holds up — from concept to operations.',
  } satisfies L,
  intro: {
    de: [
      'Ich bin Dominik Hahn und arbeite unter der Bezeichnung DH Agentic Consulting als inhabergeführtes Einzelunternehmen in Deutschland.',
      'Mein Schwerpunkt liegt an der Schnittstelle von moderner Softwareentwicklung, künstlicher Intelligenz und sicheren digitalen Architekturen. Ich entwickle eigene Produkte und Werkzeuge und unterstütze Unternehmen dabei, Technologie pragmatisch und verantwortungsvoll einzusetzen.',
    ],
    en: [
      'I am Dominik Hahn and work as DH Agentic Consulting, an owner-operated individual business based in Germany.',
      'My focus is the intersection of modern software engineering, artificial intelligence and secure digital architectures. I build my own products and tools and help businesses use technology pragmatically and responsibly.',
    ],
  } satisfies Record<Locale, string[]>,
  interests: {
    de: [
      'Agentische KI-Systeme und deren Orchestrierung',
      'Model Context Protocol und Werkzeug-Integration',
      'Software Supply Chain Security',
      'GitOps und deklarative Infrastruktur',
      'Produktentwicklung für eigene Software',
    ],
    en: [
      'Agentic AI systems and their orchestration',
      'Model Context Protocol and tool integration',
      'Software supply chain security',
      'GitOps and declarative infrastructure',
      'Product development for my own software',
    ],
  } satisfies Record<Locale, string[]>,
  principles: [
    {
      id: 'engineering',
      title: { de: 'Engineering-Philosophie', en: 'Engineering philosophy' },
      text: {
        de: 'Einfachheit vor Komplexität. Lösungen sollen verständlich, testbar und ohne Spezialwissen weiterentwickelbar bleiben. Architektur folgt dem Problem — nicht dem Trend.',
        en: 'Simplicity over complexity. Solutions should stay understandable, testable and maintainable without special knowledge. Architecture follows the problem — not the trend.',
      },
    },
    {
      id: 'security',
      title: { de: 'Security First', en: 'Security first' },
      text: {
        de: 'Sicherheit ist eine Eigenschaft des Systems, kein nachträglicher Anstrich. Least Privilege, überprüfbare Lieferketten und sichere Standardeinstellungen gehören von Anfang an dazu.',
        en: 'Security is a property of the system, not a coat of paint. Least privilege, verifiable supply chains and secure defaults belong in from the start.',
      },
    },
    {
      id: 'innovation',
      title: { de: 'Innovation', en: 'Innovation' },
      text: {
        de: 'Neue Technologien — insbesondere agentische KI — werden ausprobiert, bewertet und dort eingesetzt, wo sie einen klaren Nutzen haben.',
        en: 'New technologies — agentic AI in particular — are tried, evaluated and used where they deliver clear value.',
      },
    },
    {
      id: 'learning',
      title: { de: 'Kontinuierliches Lernen', en: 'Continuous learning' },
      text: {
        de: 'Technologie verändert sich schnell. Eigene Projekte, Experimente und technische Artikel sind der Weg, Wissen aktuell zu halten und zu teilen.',
        en: 'Technology changes fast. Own projects, experiments and technical writing are how knowledge stays current and gets shared.',
      },
    },
  ],
  competencies: [
    { label: { de: 'KI-Agenten & Orchestrierung', en: 'AI agents & orchestration' }, basis: 'service' },
    { label: { de: 'LLM-Integration', en: 'LLM integration' }, basis: 'service' },
    { label: { de: 'Model Context Protocol', en: 'Model Context Protocol' }, basis: 'service' },
    { label: { de: 'Webanwendungen & SaaS', en: 'Web applications & SaaS' }, basis: 'service' },
    { label: { de: 'API-Entwicklung', en: 'API development' }, basis: 'service' },
    { label: { de: 'Sichere CI/CD-Pipelines', en: 'Secure CI/CD pipelines' }, basis: 'service' },
    { label: { de: 'Kubernetes & GitOps', en: 'Kubernetes & GitOps' }, basis: 'service' },
    { label: { de: 'Infrastructure as Code', en: 'Infrastructure as code' }, basis: 'service' },
    { label: { de: 'Software Supply Chain Security', en: 'Software supply chain security' }, basis: 'service' },
    { label: { de: 'Webentwicklung & Unternehmenswebsites', en: 'Web development & corporate websites' }, basis: 'service' },
  ] satisfies Competency[],
} as const;

export const basisLabels: Record<CompetencyBasis, L> = {
  service: { de: 'Leistungsangebot', en: 'Service offered' },
  experience: { de: 'Berufserfahrung', en: 'Professional experience' },
  project: { de: 'In Projekten umgesetzt', en: 'Applied in projects' },
  interest: { de: 'Interessensgebiet', en: 'Area of interest' },
};
