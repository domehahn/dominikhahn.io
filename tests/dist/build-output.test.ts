/**
 * Verifies the production build in dist/ (run `pnpm build` first):
 * drafts excluded, metadata present, internal links resolve, sitemap valid, blog linked externally,
 * no inline executable scripts (CSP), and legal pages flagged while incomplete.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { XMLParser } from 'fast-xml-parser';
import { parse, type HTMLElement } from 'node-html-parser';
import { beforeAll, describe, expect, it } from 'vitest';
import { CONTACT_FORM_ENABLED } from '../../worker/contact';

const dist = path.resolve(import.meta.dirname, '../../dist');
const contentRoot = path.resolve(import.meta.dirname, '../../src/content');

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const full = path.join(dir, f);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

/** URL path served for an HTML file with build.format 'file' + Cloudflare auto-trailing-slash. */
function routeOf(file: string): string {
  const rel = '/' + path.relative(dist, file).replace(/\\/g, '/');
  if (rel === '/index.html') return '/';
  return rel.replace(/\/index\.html$/, '').replace(/\.html$/, '');
}

function resolveRoute(route: string): boolean {
  const clean = decodeURIComponent(route.split(/[?#]/)[0] ?? '/');
  if (clean === '/') return existsSync(path.join(dist, 'index.html'));
  const p = path.join(dist, clean);
  return existsSync(p + '.html') || existsSync(path.join(p, 'index.html')) || (existsSync(p) && statSync(p).isFile());
}

function draftSlugs(collection: 'projects'): { lang: string; slug: string }[] {
  const out: { lang: string; slug: string }[] = [];
  for (const lang of readdirSync(path.join(contentRoot, collection))) {
    for (const file of readdirSync(path.join(contentRoot, collection, lang))) {
      const src = readFileSync(path.join(contentRoot, collection, lang, file), 'utf8');
      if (/^draft:\s*true\s*$/m.test(src)) out.push({ lang, slug: /^slug:\s*(\S+)/m.exec(src)?.[1] ?? '' });
    }
  }
  return out;
}

function publishedSlugs(collection: 'projects', lang: string): string[] {
  return readdirSync(path.join(contentRoot, collection, lang))
    .map((file) => readFileSync(path.join(contentRoot, collection, lang, file), 'utf8'))
    .filter((src) => /^draft:\s*false\s*$/m.test(src) && !/^visibility:\s*private\s*$/m.test(src))
    .map((src) => /^slug:\s*(\S+)/m.exec(src)?.[1] ?? '');
}

let pages: { file: string; route: string; html: HTMLElement; raw: string }[] = [];

beforeAll(() => {
  if (!existsSync(path.join(dist, 'index.html'))) throw new Error('dist/ not found — run `pnpm build` first');
  pages = walk(dist)
    .filter((f) => f.endsWith('.html') && !f.includes(`${path.sep}pagefind${path.sep}`))
    .map((file) => {
      const raw = readFileSync(file, 'utf8');
      return { file, route: routeOf(file), html: parse(raw), raw };
    });
});

describe('required routes', () => {
  const routes = [
    '/', '/about', '/services', '/services/agentic-ai', '/services/software-engineering', '/services/devsecops', '/services/digital-solutions',
    '/success-stories', '/contact', '/contact/sent', '/contact/failed', '/impressum', '/datenschutz', '/404',
    '/en', '/en/about', '/en/services', '/en/services/agentic-ai', '/en/success-stories', '/en/contact', '/en/contact/sent', '/en/contact/failed',
    '/sitemap-index.xml', '/robots.txt', '/_headers',
  ];
  it.each(routes)('%s exists', (r) => expect(resolveRoute(r)).toBe(true));
  it('builds one detail page per published success story and language', () => {
    for (const lang of ['de', 'en']) {
      const prefix = lang === 'de' ? '/success-stories/' : '/en/success-stories/';
      const built = pages.filter((p) => p.route.startsWith(prefix) && p.route.split('/').length === prefix.split('/').length).length;
      expect(built, lang).toBe(publishedSlugs('projects', lang).length);
    }
  });
  it('no longer builds the old /projects routes', () => {
    for (const r of ['/projects', '/en/projects']) expect(resolveRoute(r), r).toBe(false);
  });
});

describe('draft exclusion', () => {
  it('renders no draft markers', () => {
    for (const p of pages) expect(p.raw.includes('data-draft'), p.route).toBe(false);
  });
  it.each(draftSlugs('projects').map((d) => ['projects', d] as const))(
    'does not build draft %s %o',
    (_collection, d) => {
      const route = `${d.lang === 'de' ? '' : '/en'}/success-stories/${d.slug}`;
      expect(resolveRoute(route), route).toBe(false);
      for (const p of pages) expect(p.raw.includes(`href="${route}"`), `${p.route} links to draft ${route}`).toBe(false);
    },
  );
  it('keeps drafts out of the sitemap', () => {
    const blob = readFileSync(path.join(dist, 'sitemap-0.xml'), 'utf8');
    for (const d of draftSlugs('projects')) expect(blob).not.toContain(`/${d.slug}<`);
  });
});

describe('metadata', () => {
  it('every page has lang, title, description, canonical and Open Graph tags', () => {
    for (const { route, html } of pages) {
      expect(html.querySelector('html')?.getAttribute('lang'), route).toMatch(/^(de|en)$/);
      expect(html.querySelector('title')?.text.trim().length, route).toBeGreaterThan(5);
      expect(html.querySelector('meta[name="description"]')?.getAttribute('content')?.length ?? 0, route).toBeGreaterThan(20);
      expect(html.querySelector('link[rel="canonical"]')?.getAttribute('href'), route).toMatch(/^https:\/\//);
      expect(html.querySelector('meta[property="og:image"]'), route).not.toBeNull();
      expect(html.querySelectorAll('h1').length, `${route} should have exactly one h1`).toBe(1);
    }
  });
  it('titles are unique per language', () => {
    for (const lang of ['de', 'en']) {
      const titles = pages
        .filter((p) => p.route !== '/404' && p.html.querySelector('html')?.getAttribute('lang') === lang)
        .map((p) => p.html.querySelector('title')?.text);
      const dupes = titles.filter((t, i) => titles.indexOf(t) !== i);
      expect(dupes, lang).toEqual([]);
    }
  });
  it('canonical URLs point to the page itself on the production origin', () => {
    for (const { route, html } of pages) {
      if (route === '/404') continue;
      const canonical = html.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? '';
      if (html.querySelector('meta[property="og:type"]')?.getAttribute('content') === 'article' && !canonical.startsWith('https://dominikhahn.io')) continue; // external canonicalUrl
      expect(new URL(canonical).pathname, route).toBe(route);
    }
  });
  it('hreflang alternates are reciprocal', () => {
    for (const { route, html } of pages) {
      for (const link of html.querySelectorAll('link[rel="alternate"][hreflang]')) {
        const href = link.getAttribute('href') ?? '';
        const target = new URL(href).pathname;
        if (target === route) continue;
        expect(resolveRoute(target), `${route} → ${target}`).toBe(true);
        const other = pages.find((p) => p.route === target);
        const back = other?.html.querySelectorAll('link[rel="alternate"][hreflang]').map((l) => new URL(l.getAttribute('href') ?? '').pathname) ?? [];
        expect(back, `${target} should link back to ${route}`).toContain(route);
      }
    }
  });
  it('JSON-LD blocks are valid JSON', () => {
    for (const { route, html } of pages) {
      for (const s of html.querySelectorAll('script[type="application/ld+json"]')) expect(() => JSON.parse(s.text), route).not.toThrow();
    }
  });
});

describe('links and assets', () => {
  it('internal links and assets resolve', () => {
    const broken: string[] = [];
    for (const { route, html } of pages) {
      const refs = [
        ...html.querySelectorAll('a[href]').map((a) => a.getAttribute('href') ?? ''),
        ...html.querySelectorAll('img[src], script[src]').map((e) => e.getAttribute('src') ?? ''),
        ...html.querySelectorAll('link[href]').filter((l) => !['canonical', 'alternate'].includes(l.getAttribute('rel') ?? '')).map((l) => l.getAttribute('href') ?? ''),
        ...html.querySelectorAll('source[srcset], img[srcset]').flatMap((e) => (e.getAttribute('srcset') ?? '').split(',').map((s) => s.trim().split(' ')[0] ?? '')),
      ];
      for (const ref of refs) {
        if (!ref.startsWith('/') || ref.startsWith('//')) continue;
        if (!resolveRoute(ref)) broken.push(`${route} → ${ref}`);
      }
      // In-page anchors
      for (const a of html.querySelectorAll('a[href^="#"]')) {
        const id = (a.getAttribute('href') ?? '').slice(1);
        if (id && !html.getElementById(id)) broken.push(`${route} → #${id}`);
      }
    }
    expect(broken).toEqual([]);
  });
  it('external links opened in new tabs use rel=noopener', () => {
    for (const { route, html } of pages) {
      for (const a of html.querySelectorAll('a[target="_blank"]')) expect(a.getAttribute('rel') ?? '', route).toContain('noopener');
    }
  });
  it('images have alt attributes', () => {
    for (const { route, html } of pages) for (const img of html.querySelectorAll('img')) expect(img.hasAttribute('alt'), `${route} ${img.getAttribute('src')}`).toBe(true);
  });
});

describe('content security', () => {
  it('contains no inline executable scripts or event handler attributes', () => {
    for (const { route, html, raw } of pages) {
      for (const s of html.querySelectorAll('script')) {
        const type = s.getAttribute('type');
        if (type === 'application/ld+json') continue;
        expect(s.getAttribute('src'), `${route}: inline <script> violates CSP script-src 'self'`).toBeTruthy();
      }
      expect(raw, route).not.toMatch(/\son(click|load|error|mouseover)=/i);
    }
  });
  it('does not load third-party scripts, styles or fonts', () => {
    for (const { route, html } of pages) {
      for (const el of html.querySelectorAll('script[src], link[rel="stylesheet"], link[rel="preload"]')) {
        const url = el.getAttribute('src') ?? el.getAttribute('href') ?? '';
        expect(url.startsWith('/'), `${route}: external resource ${url}`).toBe(true);
      }
    }
  });
  it('_headers defines the security headers', () => {
    const headers = readFileSync(path.join(dist, '_headers'), 'utf8');
    for (const h of ['Content-Security-Policy:', "frame-ancestors 'none'", 'Strict-Transport-Security:', 'X-Content-Type-Options: nosniff', 'Referrer-Policy:', 'Permissions-Policy:']) {
      expect(headers).toContain(h);
    }
    expect(headers).not.toMatch(/script-src[^;]*'unsafe-inline'/);
    expect(headers).not.toMatch(/script-src[^;]*'unsafe-eval'/);
  });
});

describe('sitemap and external blog', () => {
  const xml = new XMLParser({ ignoreAttributes: false });
  it('no internal blog or feed is built', () => {
    for (const r of ['/blog', '/en/blog', '/rss.xml', '/en/rss.xml']) expect(resolveRoute(r), r).toBe(false);
  });
  it('the main navigation links the external AgenticStack blog in a new tab', () => {
    for (const r of ['/', '/en']) {
      const page = pages.find((p) => p.route === r);
      const link = page?.html.querySelector('header nav a[href="https://www.agenticstack.eu/blog"]');
      expect(link, r).toBeTruthy();
      expect(link?.getAttribute('target'), r).toBe('_blank');
      expect(link?.getAttribute('rel'), r).toContain('noopener');
    }
  });
  it('sitemap lists pages with absolute URLs and excludes 404', () => {
    const sm = xml.parse(readFileSync(path.join(dist, 'sitemap-0.xml'), 'utf8'));
    const urls: string[] = [sm.urlset.url].flat().map((u: { loc: string }) => u.loc);
    expect(urls).toContain('https://dominikhahn.io/');
    expect(urls).toContain('https://dominikhahn.io/en/success-stories');
    expect(urls.some((u) => u.includes('/blog'))).toBe(false);
    expect(urls.some((u) => u.includes('404'))).toBe(false);
  });
});

describe('legal readiness', () => {
  it('legal pages are marked noindex and show the missing-data notice while incomplete', async () => {
    const { legalComplete } = await import('~/config/legal');
    for (const r of ['/impressum', '/datenschutz']) {
      const page = pages.find((p) => p.route === r);
      expect(page).toBeDefined();
      if (!legalComplete) {
        expect(page!.raw).toContain('data-legal-incomplete');
        expect(page!.html.querySelector('meta[name="robots"]')?.getAttribute('content')).toContain('noindex');
      }
    }
  });
});

describe('contact form', () => {
  it.skipIf(CONTACT_FORM_ENABLED)('is absent while switched off, e-mail stays available', () => {
    for (const route of ['/contact', '/en/contact']) {
      const page = pages.find((p) => p.route === route);
      expect(page, route).toBeDefined();
      expect(page!.html.querySelector('form[data-contact-form]'), route).toBeNull();
      expect(page!.html.querySelector('main a[href^="mailto:"]'), route).toBeTruthy();
    }
    const privacy = pages.find((p) => p.route === '/datenschutz');
    expect(privacy?.html.querySelector('main')?.text).toContain('derzeit deaktiviert');
  });
  it.skipIf(!CONTACT_FORM_ENABLED)('posts to the same-origin API with a hidden honeypot and no third-party resources', () => {
    for (const route of ['/contact', '/en/contact']) {
      const page = pages.find((p) => p.route === route);
      expect(page, route).toBeDefined();
      const formEl = page!.html.querySelector('form[data-contact-form]');
      expect(formEl?.getAttribute('action')).toBe('/api/contact');
      expect(formEl?.getAttribute('method')).toBe('post');
      for (const name of ['name', 'email', 'message']) {
        const id = formEl?.querySelector(`[name="${name}"]`)?.getAttribute('id');
        expect(id && page!.html.querySelector(`label[for="${id}"]`), `${route} label for ${name}`).toBeTruthy();
      }
      expect(formEl?.querySelector('[name="website"]')?.closest('[aria-hidden="true"]')).toBeTruthy();
    }
  });
  it('status pages are not indexed', () => {
    for (const route of ['/contact/sent', '/contact/failed', '/en/contact/sent', '/en/contact/failed']) {
      const page = pages.find((p) => p.route === route);
      expect(page?.html.querySelector('meta[name="robots"]')?.getAttribute('content'), route).toContain('noindex');
    }
  });
  it('the privacy policy covers the contact form', () => {
    const page = pages.find((p) => p.route === '/datenschutz');
    expect(page?.html.getElementById('kontaktformular')?.text).toContain('Kontaktformular');
  });
});
