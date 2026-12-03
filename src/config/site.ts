/**
 * Central site configuration. Single source of truth for brand, navigation and contact data.
 * Values marked `null` are not configured yet and are reported by `pnpm check:production`.
 */
export const site = {
  /** Canonical origin; overridden by SITE_URL at build time (see astro.config.mjs). */
  origin: import.meta.env.SITE ?? 'https://dominikhahn.io',
  domain: 'dominikhahn.io',
  owner: 'Dominik Hahn',
  business: 'DH Agentic Consulting',
  slogan: 'Next Level Solutions',
  defaultLocale: 'de',
  locales: ['de', 'en'],
  /**
   * Public contact address shown on the contact page and in the footer.
   * NOT CONFIGURED: set a real mailbox before production (e.g. a role address on dominikhahn.io).
   */
  email: null as string | null,
  /** The owner's technical blog is published externally on AgenticStack. */
  blog: {
    name: 'AgenticStack',
    url: 'https://www.agenticstack.eu/blog',
    /** Tagline as published on agenticstack.eu. */
    tagline: 'Engineering the transition from DevSecOps to Agentic Engineering.',
  },
  /**
   * Social profiles. Only add profiles that actually exist and belong to the owner.
   * An entry with `url: null` is not rendered.
   */
  social: [
    { id: 'github', label: 'GitHub', url: 'https://github.com/domehahn' as string | null },
    { id: 'linkedin', label: 'LinkedIn', url: null as string | null },
  ],
} as const;

export type Locale = 'de' | 'en';
export const locales: readonly Locale[] = ['de', 'en'];
export const defaultLocale: Locale = 'de';

export const configuredSocial = site.social.filter(
  (s): s is (typeof site.social)[number] & { url: string } => typeof s.url === 'string' && s.url.length > 0,
);
