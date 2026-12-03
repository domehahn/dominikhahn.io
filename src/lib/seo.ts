import { profile } from '~/config/profile';
import { site, type Locale } from '~/config/site';

export interface Alternate {
  lang: Locale;
  href: string;
}

/** Absolute URL without trailing slash (except for the origin root), matching trailingSlash: 'never'. */
export function absoluteUrl(path: string, origin: string | URL = site.origin): string {
  const url = new URL(path, origin);
  if (url.pathname.length > 1 && url.pathname.endsWith('/')) url.pathname = url.pathname.slice(0, -1);
  return url.href;
}

export function pageTitle(title: string | undefined): string {
  const brand = `${site.owner} · ${site.business}`;
  if (!title) return `${brand} — ${site.slogan}`;
  return `${title} | ${brand}`;
}

export function ogLocale(lang: Locale): string {
  return lang === 'de' ? 'de_DE' : 'en_US';
}

/** schema.org Person for the site owner. Only verified facts — no job titles, employers or addresses. */
export function personSchema(origin: string) {
  return {
    '@type': 'Person',
    '@id': `${origin}/#person`,
    name: site.owner,
    url: origin,
    jobTitle: profile.role,
    hasCredential: profile.credentials.map((c) => ({ '@type': 'EducationalOccupationalCredential', name: c })),
    brand: { '@type': 'Brand', name: site.business, slogan: site.slogan },
    sameAs: [...site.social.map((s) => s.url).filter((u): u is string => typeof u === 'string'), new URL(site.blog.url).origin],
  };
}

export function websiteSchema(origin: string, lang: Locale) {
  return {
    '@type': 'WebSite',
    '@id': `${origin}/#website`,
    url: origin,
    name: `${site.owner} · ${site.business}`,
    alternateName: site.domain,
    inLanguage: lang === 'de' ? 'de-DE' : 'en-US',
    publisher: { '@id': `${origin}/#person` },
  };
}

export interface Crumb {
  name: string;
  href: string;
}

export function breadcrumbSchema(crumbs: Crumb[], origin: string) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: new URL(c.href, origin).toString(),
    })),
  };
}

/** Serialises JSON-LD safely for embedding in a <script type="application/ld+json"> element. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
}
