import { describe, expect, it } from 'vitest';
import { slugify } from '~/config/taxonomy';
import { localizePath, localeFromPath, stripLocale, otherLocale } from '~/i18n/routing';
import { absoluteUrl, jsonLd, pageTitle } from '~/lib/seo';
import { legal, legalIssues, legalOpenItems, type LegalConfig } from '~/config/legal';

describe('slugify', () => {
  it('creates kebab-case slugs incl. German characters', () => {
    expect(slugify('Static Site')).toBe('static-site');
    expect(slugify('Größe & Übersicht')).toBe('grosse-ubersicht');
    expect(slugify('C++')).toBe('cplusplus');
    expect(slugify('Node.js')).toBe('node-js');
  });
});

describe('i18n routing', () => {
  it('localizes paths with German as unprefixed default', () => {
    expect(localizePath('/', 'de')).toBe('/');
    expect(localizePath('/', 'en')).toBe('/en');
    expect(localizePath('/about', 'en')).toBe('/en/about');
    expect(localizePath('blog', 'de')).toBe('/blog');
  });
  it('detects and strips locales', () => {
    expect(localeFromPath('/en/blog/x')).toBe('en');
    expect(localeFromPath('/blog/x')).toBe('de');
    expect(localeFromPath('/english-post')).toBe('de');
    expect(stripLocale('/en/blog/x')).toBe('/blog/x');
    expect(stripLocale('/en')).toBe('/');
    expect(otherLocale('de')).toBe('en');
  });
});

describe('seo helpers', () => {
  it('builds absolute URLs without trailing slash', () => {
    expect(absoluteUrl('/about/', 'https://dominikhahn.io')).toBe('https://dominikhahn.io/about');
    expect(absoluteUrl('/', 'https://dominikhahn.io')).toBe('https://dominikhahn.io/');
  });
  it('escapes JSON-LD so it cannot break out of the script element', () => {
    const out = jsonLd({ name: '</script><script>alert(1)</script>' });
    expect(out).not.toContain('</script>');
    expect(JSON.parse(out)).toEqual({ name: '</script><script>alert(1)</script>' });
  });
  it('formats titles', () => {
    expect(pageTitle('Blog')).toBe('Blog | Dominik Hahn · DH Agentic Consulting');
    expect(pageTitle(undefined)).toContain('Next Level Solutions');
  });
});

describe('legal readiness', () => {
  it('reports every missing mandatory field of the current configuration', () => {
    const fields = legalIssues().map((i) => i.field);
    if (legal.address === null) expect(fields).toContain('address');
    if (!legal.reviewed) expect(fields).toContain('reviewed');
  });
  it('accepts a complete configuration', () => {
    const complete: LegalConfig = {
      ...legal,
      address: { street: 'Musterstraße 1', postalCode: '12345', city: 'Musterstadt', country: 'Deutschland' },
      email: 'mail@example.org',
      phone: '+49 000 000000',
      hasVatId: false,
      isRegistered: false,
      editorialResponsible: { name: 'X', address: { street: 'a', postalCode: '1', city: 'b', country: 'c' } },
      supervisoryAuthority: { name: 'Behörde', url: 'https://example.org' },
      reviewed: true,
    };
    expect(legalIssues(complete)).toEqual([]);
  });
  it('does not block on postponed questions but keeps them open', () => {
    const cfg: LegalConfig = { ...legal, hasVatId: null, isRegistered: null, deferred: ['hasVatId', 'isRegistered'] };
    const fields = legalIssues(cfg).map((i) => i.field);
    expect(fields).not.toContain('hasVatId');
    expect(fields).not.toContain('isRegistered');
    expect(legalOpenItems(cfg).map((i) => i.field)).toEqual(['hasVatId', 'isRegistered']);
    const notDeferred: LegalConfig = { ...cfg, deferred: [] };
    expect(legalIssues(notDeferred).map((i) => i.field)).toEqual(expect.arrayContaining(['hasVatId', 'isRegistered']));
  });
  it('requires the VAT ID when one is declared', () => {
    const cfg: LegalConfig = { ...legal, hasVatId: true, vatId: null };
    expect(legalIssues(cfg).map((i) => i.field)).toContain('vatId');
  });
});
