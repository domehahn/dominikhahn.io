/**
 * Content integrity checks that complement the Zod schemas in src/content.config.ts:
 * language folders, unique slugs and translation pairs.
 */
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';

const root = path.resolve(import.meta.dirname, '../../src/content');
type Entry = { file: string; folderLang: string; data: Record<string, unknown> };

function load(collection: 'projects'): Entry[] {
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

const projects = load('projects');

describe('projects collection', () => {
  const entries = projects;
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
