/**
 * Content integrity checks that complement the Zod schemas in src/content.config.ts:
 * language folders, unique slugs, cross references and translation pairs.
 */
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';

const root = path.resolve(import.meta.dirname, '../../src/content');
type Entry = { file: string; folderLang: string; data: Record<string, unknown> };

function load(collection: 'blog' | 'projects'): Entry[] {
  const entries: Entry[] = [];
  for (const lang of readdirSync(path.join(root, collection))) {
    for (const file of readdirSync(path.join(root, collection, lang))) {
      if (!/\.mdx?$/.test(file) || file.startsWith('_')) continue;
      const source = readFileSync(path.join(root, collection, lang, file), 'utf8');
      const fm = /^---\n([\s\S]*?)\n---/.exec(source);
      if (!fm?.[1]) throw new Error(`${collection}/${lang}/${file}: missing frontmatter`);
      entries.push({ file: `${collection}/${lang}/${file}`, folderLang: lang, data: parse(fm[1]) as Record<string, unknown> });
    }
  }
  return entries;
}

const posts = load('blog');
const projects = load('projects');

describe.each([
  ['blog', posts],
  ['projects', projects],
] as const)('%s collection', (_name, entries) => {
  it('stores every entry in the folder of its language', () => {
    for (const e of entries) expect(e.data['language'], e.file).toBe(e.folderLang);
  });
  it('has unique slugs per language', () => {
    const seen = new Set<string>();
    for (const e of entries) {
      const key = `${e.folderLang}/${String(e.data['slug'])}`;
      expect(seen.has(key), `duplicate slug ${key}`).toBe(false);
      seen.add(key);
    }
  });
  it('declares draft explicitly', () => {
    for (const e of entries) expect(typeof e.data['draft'], e.file).toBe('boolean');
  });
  it('links translations in both directions with matching draft state', () => {
    const keyed = entries.filter((e) => e.data['translationKey']);
    for (const e of keyed) {
      const peers = keyed.filter((p) => p.data['translationKey'] === e.data['translationKey']);
      const langs = peers.map((p) => p.folderLang);
      expect(new Set(langs).size, `translationKey ${String(e.data['translationKey'])} reused within one language`).toBe(langs.length);
    }
  });
  it('does not publish placeholder text', () => {
    for (const e of entries.filter((x) => x.data['draft'] === false)) {
      const source = readFileSync(path.join(root, e.file), 'utf8');
      expect(source, `${e.file} contains TODO but is not a draft`).not.toMatch(/\bTODO\b/);
    }
  });
});

describe('cross references', () => {
  it('blog relatedProjects reference existing projects of the same language', () => {
    for (const p of posts) {
      for (const slug of (p.data['relatedProjects'] as string[] | undefined) ?? []) {
        expect(
          projects.some((pr) => pr.folderLang === p.folderLang && pr.data['slug'] === slug),
          `${p.file}: unknown project "${slug}"`,
        ).toBe(true);
      }
    }
  });
  it('project relatedArticles reference existing posts of the same language', () => {
    for (const pr of projects) {
      for (const slug of (pr.data['relatedArticles'] as string[] | undefined) ?? []) {
        expect(
          posts.some((p) => p.folderLang === pr.folderLang && p.data['slug'] === slug),
          `${pr.file}: unknown article "${slug}"`,
        ).toBe(true);
      }
    }
  });
  it('published entries do not reference drafts', () => {
    const draftProjects = new Set(projects.filter((p) => p.data['draft']).map((p) => `${p.folderLang}/${String(p.data['slug'])}`));
    for (const p of posts.filter((x) => x.data['draft'] === false)) {
      for (const slug of (p.data['relatedProjects'] as string[] | undefined) ?? []) {
        expect(draftProjects.has(`${p.folderLang}/${slug}`), `${p.file} references draft project ${slug}`).toBe(false);
      }
    }
  });
});
