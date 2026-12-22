/**
 * Service areas. Text is editorial content owned by Dominik Hahn — review and adjust freely.
 * Keep statements factual: describe what is offered, not invented results, clients or credentials.
 */
import type { Locale } from './site';

type L = Record<Locale, string>;

export interface ServiceArea {
  slug: 'agentic-ai' | 'software-engineering' | 'devsecops' | 'digital-solutions';
  icon: 'bot' | 'code' | 'shield' | 'globe';
  title: L;
  short: L;
  topics: Record<Locale, string[]>;
  intro: L;
  questions: Record<Locale, string[]>;
  approach: Record<Locale, { title: string; text: string }[]>;
}

export const approachDe = [
  { title: 'Verstehen', text: 'Ausgangslage, Ziele, Rahmenbedingungen und bestehende Systeme klären — bevor Technologie gewählt wird.' },
  {
    title: 'Entwerfen',
    text: 'Architektur und Vorgehen so einfach wie möglich und so robust wie nötig skizzieren, inklusive Sicherheits- und Betriebsaspekten.',
  },
  { title: 'Umsetzen', text: 'In kleinen, überprüfbaren Schritten bauen — mit Tests, Code Review und automatisierten Pipelines.' },
  { title: 'Übergeben', text: 'Dokumentation und Wissenstransfer, damit Lösungen ohne Abhängigkeit weiterbetrieben werden können.' },
];
export const approachEn = [
  { title: 'Understand', text: 'Clarify the starting point, goals, constraints and existing systems — before choosing technology.' },
  {
    title: 'Design',
    text: 'Outline architecture and approach as simple as possible and as robust as necessary, including security and operations.',
  },
  { title: 'Build', text: 'Deliver in small, reviewable increments — with tests, code review and automated pipelines.' },
  { title: 'Hand over', text: 'Documentation and knowledge transfer so solutions can be operated without lock-in.' },
];

export const services: ServiceArea[] = [
  {
    slug: 'agentic-ai',
    icon: 'bot',
    title: { de: 'Agentic AI & Intelligence', en: 'Agentic AI & Intelligence' },
    short: {
      de: 'KI-Agenten, Orchestrierung und LLM-Integration — eingebettet in bestehende Systeme und mit klaren Leitplanken.',
      en: 'AI agents, orchestration and LLM integration — embedded in existing systems with clear guardrails.',
    },
    topics: {
      de: [
        'KI-Agenten',
        'Agenten-Orchestrierung',
        'Multi-Agenten-Systeme',
        'LLM-Integration',
        'Model Context Protocol (MCP)',
        'Intelligente Automatisierung',
        'Enterprise-AI-Architekturen',
      ],
      en: [
        'AI agents',
        'Agent orchestration',
        'Multi-agent systems',
        'LLM integration',
        'Model Context Protocol (MCP)',
        'Intelligent automation',
        'Enterprise AI architectures',
      ],
    },
    intro: {
      de: 'Agentische Systeme verbinden Sprachmodelle mit Werkzeugen, Daten und Prozessen. Damit sie im Unternehmensalltag verlässlich funktionieren, braucht es mehr als einen Prompt: saubere Schnittstellen, nachvollziehbare Entscheidungen, Berechtigungskonzepte und eine Architektur, die Fehler einkalkuliert.',
      en: 'Agentic systems connect language models with tools, data and processes. Making them reliable in day-to-day business takes more than a prompt: clean interfaces, traceable decisions, permission concepts and an architecture that expects failure.',
    },
    questions: {
      de: [
        'Welche Aufgaben eignen sich für Agenten — und welche bewusst nicht?',
        'Wie werden Werkzeuge und Datenquellen sicher angebunden, z. B. über das Model Context Protocol?',
        'Wie lassen sich mehrere Agenten koordinieren, überwachen und begrenzen?',
        'Wie werden Ergebnisse geprüft, protokolliert und reproduzierbar gemacht?',
      ],
      en: [
        'Which tasks suit agents — and which deliberately do not?',
        'How are tools and data sources connected securely, e.g. via the Model Context Protocol?',
        'How can multiple agents be coordinated, observed and constrained?',
        'How are results evaluated, logged and made reproducible?',
      ],
    },
    approach: { de: approachDe, en: approachEn },
  },
  {
    slug: 'software-engineering',
    icon: 'code',
    title: { de: 'Software Engineering', en: 'Software Engineering' },
    short: {
      de: 'Webanwendungen, SaaS-Plattformen und APIs mit moderner, wartbarer Architektur — von der Idee bis zum Produkt.',
      en: 'Web applications, SaaS platforms and APIs with modern, maintainable architecture — from idea to product.',
    },
    topics: {
      de: [
        'Webanwendungen',
        'SaaS-Plattformen',
        'API-Entwicklung',
        'Moderne Softwarearchitekturen',
        'Cloud-native Anwendungen',
        'Produktentwicklung',
      ],
      en: [
        'Web applications',
        'SaaS platforms',
        'API development',
        'Modern software architectures',
        'Cloud-native applications',
        'Product development',
      ],
    },
    intro: {
      de: 'Gute Software entsteht aus klaren Anforderungen, einer passenden Architektur und konsequenter Qualitätssicherung. Im Mittelpunkt stehen Lösungen, die verständlich bleiben, sich testen lassen und mit dem Produkt wachsen können.',
      en: 'Good software comes from clear requirements, a fitting architecture and consistent quality assurance. The focus is on solutions that stay understandable, are testable and can grow with the product.',
    },
    questions: {
      de: [
        'Welche Architektur passt zur Teamgröße, zum Budget und zur erwarteten Last?',
        'Wie werden APIs stabil, versioniert und gut dokumentiert?',
        'Wie wird aus einem Prototyp ein betreibbares Produkt?',
        'Wo lohnt sich Cloud-native — und wo ist ein einfacher Ansatz besser?',
      ],
      en: [
        'Which architecture fits team size, budget and expected load?',
        'How do APIs become stable, versioned and well documented?',
        'How does a prototype become an operable product?',
        'Where does cloud native pay off — and where is a simpler approach better?',
      ],
    },
    approach: { de: approachDe, en: approachEn },
  },
  {
    slug: 'devsecops',
    icon: 'shield',
    title: { de: 'DevSecOps & Cloud', en: 'DevSecOps & Cloud' },
    short: {
      de: 'Sichere CI/CD-Pipelines, GitOps, Kubernetes und Infrastructure as Code — Sicherheit als Teil des Entwicklungsprozesses.',
      en: 'Secure CI/CD pipelines, GitOps, Kubernetes and infrastructure as code — security as part of the development process.',
    },
    topics: {
      de: [
        'Sichere CI/CD',
        'GitOps',
        'Kubernetes',
        'Infrastructure as Code',
        'Software Supply Chain Security',
        'Application Security',
        'Automatisierung',
      ],
      en: [
        'Secure CI/CD',
        'GitOps',
        'Kubernetes',
        'Infrastructure as code',
        'Software supply chain security',
        'Application security',
        'Automation',
      ],
    },
    intro: {
      de: 'Sicherheit wirkt am besten, wenn sie automatisiert und früh im Prozess verankert ist. DevSecOps verbindet Entwicklung, Betrieb und Sicherheit über reproduzierbare Pipelines, deklarative Infrastruktur und überprüfbare Lieferketten.',
      en: 'Security works best when it is automated and anchored early in the process. DevSecOps connects development, operations and security through reproducible pipelines, declarative infrastructure and verifiable supply chains.',
    },
    questions: {
      de: [
        'Wie wird eine CI/CD-Pipeline nach dem Least-Privilege-Prinzip aufgebaut?',
        'Wie werden Abhängigkeiten, Container-Images und Artefakte überprüfbar (SBOM, Signaturen)?',
        'Wie lassen sich Kubernetes-Umgebungen per GitOps nachvollziehbar betreiben?',
        'Welche Sicherheitsprüfungen gehören automatisiert in jeden Pull Request?',
      ],
      en: [
        'How is a CI/CD pipeline built on least privilege?',
        'How do dependencies, container images and artifacts become verifiable (SBOM, signatures)?',
        'How can Kubernetes environments be operated traceably with GitOps?',
        'Which security checks belong in every pull request, automatically?',
      ],
    },
    approach: { de: approachDe, en: approachEn },
  },
  {
    slug: 'digital-solutions',
    icon: 'globe',
    title: { de: 'Digital Solutions & Media', en: 'Digital Solutions & Media' },
    short: {
      de: 'Digitale Präsenz, Webentwicklung und Prozessoptimierung — besonders für regionale Unternehmen.',
      en: 'Digital presence, web development and process optimization — especially for regional businesses.',
    },
    topics: {
      de: [
        'Digitale Unternehmenspräsenz',
        'Webentwicklung',
        'Unternehmenswebsites',
        'Digitale Kommunikation',
        'Content und Medien',
        'Digitale Prozessoptimierung',
      ],
      en: [
        'Digital business presence',
        'Web development',
        'Corporate websites',
        'Digital communication',
        'Content and media',
        'Digital process optimization',
      ],
    },
    intro: {
      de: 'Eine schnelle, sichere und gut gepflegte Website ist für viele Unternehmen der wichtigste digitale Kontaktpunkt. Dazu kommen Abläufe, die sich mit überschaubarem Aufwand digitalisieren lassen — ohne unnötige Abhängigkeiten von Plattformen oder Tracking.',
      en: 'For many businesses a fast, secure and well-maintained website is the most important digital touchpoint. Add to that processes that can be digitized with reasonable effort — without unnecessary platform dependencies or tracking.',
    },
    questions: {
      de: [
        'Wie wird eine Website schnell, barrierearm und datensparsam?',
        'Welche Inhalte und Strukturen helfen Kundinnen und Kunden wirklich weiter?',
        'Welche wiederkehrenden Abläufe lassen sich sinnvoll automatisieren?',
        'Wie bleibt die Lösung ohne großen Aufwand pflegbar?',
      ],
      en: [
        'How does a website become fast, accessible and privacy-friendly?',
        'Which content and structure actually help customers?',
        'Which recurring workflows are worth automating?',
        'How does the solution stay easy to maintain?',
      ],
    },
    approach: { de: approachDe, en: approachEn },
  },
];

export function getService(slug: string): ServiceArea | undefined {
  return services.find((s) => s.slug === slug);
}
