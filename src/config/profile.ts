/**
 * Personal profile shown on /about. Edit freely — this is the single place for profile content.
 *
 * Rules (see AGENTS.md): no invented employers, job history, degrees, certifications or achievements.
 * `basis` distinguishes WHY a competency is listed:
 *   - 'service'    offered as a service (see src/config/services.ts)
 *   - 'experience' verified professional experience (owner-confirmed only)
 *   - 'project'    demonstrated in a published project
 *   - 'interest'   personal/technical interest, currently explored
 * Role, education, certification and career path are taken from the owner's own published profile on
 * AgenticStack (https://www.agenticstack.eu/about, source: github.com/domehahn/agenticstack
 * src/app/about/page.tsx and src/config/authors.ts). German texts are translations of that profile.
 * The owner still confirms the page as a whole by setting `reviewed: true`.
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
  // Confirmed by the owner on 2026-12-04.
  reviewed: true,
  /** Path to an authorized portrait in src/assets — null renders no photo (never use generated portraits). */
  photo: null as null | { src: string; alt: L },
  /** As published on agenticstack.eu. */
  role: 'Senior DevSecOps Engineer & Software Architect',
  credentials: ['M.Sc. Computer Science', 'iSAQB CPSA-F', 'DFB C-Lizenz'],
  headline: {
    de: 'Technologie, die trägt — vom Konzept bis zum Betrieb.',
    en: 'Technology that holds up — from concept to operations.',
  } satisfies L,
  intro: {
    de: [
      'Ich bin Dominik Hahn, Senior DevSecOps Engineer und Softwarearchitekt, und arbeite unter der Bezeichnung DH Agentic Consulting als inhabergeführtes Einzelunternehmen in Deutschland.',
      'Mit einem Master of Science in Informatik (Schwerpunkt Anwendungsentwicklung) und einer Zertifizierung in Softwarearchitektur (iSAQB CPSA-F) blicke ich auf mehr als ein Jahrzehnt Software Engineering über den gesamten Lebenszyklus zurück: von klassischer Backend-Entwicklung über Architekturberatung bis zu Cloud-Native-Plattformen und DevSecOps in regulierten Branchen.',
      'Mein Schwerpunkt liegt an der Schnittstelle von moderner Softwareentwicklung, künstlicher Intelligenz und sicheren digitalen Architekturen. Ich entwickle eigene Produkte und Werkzeuge und unterstütze Unternehmen dabei, Technologie pragmatisch und verantwortungsvoll einzusetzen.',
      // Owner-confirmed 2026-12-23.
      'Außerhalb der Technik bin ich lizenzierter Fußballtrainer im Kinderfußball und Inhaber der DFB-C-Lizenz. Aus dieser Arbeit im Verein ist SQUORA entstanden, eine eigenständige App für Teams, Vereine und Verbände.',
    ],
    en: [
      'I am Dominik Hahn, a Senior DevSecOps Engineer and software architect, and work as DH Agentic Consulting, an owner-operated individual business based in Germany.',
      'With a Master of Science in Computer Science (focused on application development) and a certification in software architecture (iSAQB CPSA-F), my path in software engineering spans more than a decade across the full lifecycle: from classical backend development to enterprise architecture consulting, cloud-native platforms and DevSecOps in regulated industries.',
      'My focus is the intersection of modern software engineering, artificial intelligence and secure digital architectures. I build my own products and tools and help businesses use technology pragmatically and responsibly.',
      'Outside of technology, I am a licensed football coach in children’s football and hold the DFB C licence. SQUORA, an independent app for teams, clubs and federations, grew out of this work at club level.',
    ],
  } satisfies Record<Locale, string[]>,
  /** Career path, as published on agenticstack.eu/about. */
  career: [
    {
      title: { de: 'Vom Backend Engineering zu verteilten Systemen', en: 'From backend engineering to distributed systems' },
      text: {
        de: 'Angefangen habe ich als klassischer Softwareentwickler mit Backend-Modulen, Berechnungskernen und Online-Antragsstrecken im Finanzsektor: Java-basierte Services, komplexe Drittanbieter- und Scoring-Integrationen, Migrationen relationaler Datenbanken, Last- und UI-Testautomatisierung, DSGVO-Löschkonzepte und Anwendungssicherheit.',
        en: 'I started out as a classical software engineer building backend modules, calculation kernels and online application workflows in the financial sector: Java-based services, complex third-party and scoring integrations, relational database migrations, load and UI test automation, GDPR data-deletion concepts and application security work.',
      },
    },
    {
      title: { de: 'Architekturberatung & Cloud-Native-Modernisierung', en: 'Architecture consulting & cloud-native modernization' },
      text: {
        de: 'In der technischen Beratung und Softwarearchitektur lag mein Fokus auf der Modernisierung gewachsener Systemlandschaften hin zu verteilten, cloud-nativen Systemen. In zahlreichen Projekten habe ich Microservices und Self-Contained Systems (Java, Spring Boot, Go) entworfen und gebaut, API-Strategien rund um REST, GraphQL und zentrale OpenAPI-Governance etabliert und Teams durch Containerisierung, Proof-of-Concept-Evaluierungen und Architektur-Refactorings begleitet.',
        en: 'Moving into technical consulting and software architecture, my focus shifted toward modernizing legacy landscapes into distributed, cloud-native systems. Across numerous projects, I designed and built microservices and self-contained systems (Java, Spring Boot, Go), established API strategies around REST, GraphQL and centralized OpenAPI governance, and guided teams through containerization, proof-of-concept evaluations and architectural refactoring.',
      },
    },
    {
      title: { de: 'DevSecOps, Kubernetes-Plattformen & Agentic Engineering', en: 'DevSecOps, Kubernetes platforms & agentic engineering' },
      text: {
        de: 'In den letzten Jahren habe ich vor allem an der Schnittstelle von Architektur, Entwicklung, Sicherheit und Betrieb gearbeitet, als Senior DevOps und DevSecOps Engineer in großen Unternehmensumgebungen.',
        en: 'In recent years, I have worked primarily at the intersection of architecture, development, security and operations as a Senior DevOps and DevSecOps Engineer in large enterprise environments.',
      },
      points: [
        {
          title: { de: 'Plattform- & Infrastrukturautomatisierung', en: 'Platform & infrastructure automation' },
          text: {
            de: 'Aufbau und Betrieb reproduzierbarer Kubernetes-Plattformen mit Infrastructure as Code (Terraform, Ansible, Helm) und Git-basierten Workflows.',
            en: 'Building and operating reproducible Kubernetes platforms using infrastructure as code (Terraform, Ansible, Helm) and Git-based workflows.',
          },
        },
        {
          title: { de: 'DevSecOps & Pipeline-Governance', en: 'DevSecOps & pipeline governance' },
          text: {
            de: 'Entwurf von GitLab-CI/CD-Pipelines mit integriertem Quellcode- und Container-Schwachstellenscanning, gehärteten Container-Base-Images und automatisierten Compliance-Jobs.',
            en: 'Designing GitLab CI/CD pipelines with integrated source-code and container vulnerability scanning, hardened container base images and automated compliance jobs.',
          },
        },
        {
          title: { de: 'Resilienz- & Sicherheitsarchitektur', en: 'Resilience & security architecture' },
          text: {
            de: 'Mitarbeit in Architekturboards, Fehlertoleranz-Muster, DDoS- und Rate-Limiting-Konzepte sowie Mentoring von Engineering-Teams.',
            en: 'Contributing to architecture boards, fault-tolerance patterns, DDoS and rate-limiting concepts, and mentoring engineering teams.',
          },
        },
        {
          title: { de: 'AI-native & agentische Workflows', en: 'AI-native & agentic workflows' },
          text: {
            de: 'Bewährte DevSecOps-Leitplanken und Prinzipien der Softwarearchitektur kombiniert mit autonomen Coding-Agenten, MCP und Spec-driven Engineering.',
            en: 'Combining proven DevSecOps guardrails and software architecture principles with autonomous coding agents, MCP and spec-driven engineering.',
          },
        },
      ],
    },
  ],
  interests: {
    de: [
      'Agentische KI-Systeme und deren Orchestrierung',
      'Model Context Protocol und Werkzeug-Integration',
      'Software Supply Chain Security',
      'GitOps und deklarative Infrastruktur',
      'Context Engineering und Spec-driven Development',
      'Produktentwicklung für eigene Software',
    ],
    en: [
      'Agentic AI systems and their orchestration',
      'Model Context Protocol and tool integration',
      'Software supply chain security',
      'GitOps and declarative infrastructure',
      'Context engineering and spec-driven development',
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
        de: 'Technologie verändert sich schnell. Eigene Projekte, Experimente und technische Artikel auf AgenticStack sind der Weg, Wissen aktuell zu halten und zu teilen.',
        en: 'Technology changes fast. Own projects, experiments and technical writing on AgenticStack are how knowledge stays current and gets shared.',
      },
    },
  ],
  competencies: [
    { label: { de: 'Kubernetes-Plattformen', en: 'Kubernetes platforms' }, basis: 'experience' },
    { label: { de: 'Terraform, Ansible, Helm', en: 'Terraform, Ansible, Helm' }, basis: 'experience' },
    { label: { de: 'GitLab CI/CD & Security-Scanning', en: 'GitLab CI/CD & security scanning' }, basis: 'experience' },
    { label: { de: 'Microservices (Java, Spring Boot, Go)', en: 'Microservices (Java, Spring Boot, Go)' }, basis: 'experience' },
    { label: { de: 'REST, GraphQL & OpenAPI-Governance', en: 'REST, GraphQL & OpenAPI governance' }, basis: 'experience' },
    { label: { de: 'Architekturberatung & Modernisierung', en: 'Architecture consulting & modernization' }, basis: 'experience' },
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
