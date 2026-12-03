#!/usr/bin/env node
// Content scaffolding. Creates MDX files with valid frontmatter — always as drafts.
//
//   pnpm new project --lang de --title "Name"  [--category open-source]
//
// Blog articles are published on AgenticStack (https://www.agenticstack.eu), not in this repository.
// The template lives in content-templates/projects/. See docs/content-authoring.md.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

const root = path.resolve(import.meta.dirname, '..');
const kind = process.argv[2];
const { values } = parseArgs({
  args: process.argv.slice(3),
  options: {
    lang: { type: 'string', default: 'de' },
    title: { type: 'string' },
    category: { type: 'string' },
    slug: { type: 'string' },
    force: { type: 'boolean', default: false },
  },
});

function fail(message) {
  console.error(`✖ ${message}`);
  process.exit(1);
}

export function slugify(value) {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

const lang = values.lang;
if (!['de', 'en'].includes(lang)) fail('--lang must be de or en');

const yamlString = (s) => JSON.stringify(s);

function write(dir, slug, content) {
  const target = path.join(root, 'src/content', dir, lang, `${slug}.mdx`);
  if (existsSync(target) && !values.force) fail(`${path.relative(root, target)} already exists (use --force to overwrite)`);
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, content);
  console.log(`✔ created ${path.relative(root, target)} (draft: true)`);
}

switch (kind) {
  case 'project': {
    if (!values.title) fail('--title is required');
    const slug = values.slug ?? slugify(values.title);
    const body = readFileSync(path.join(root, 'content-templates/projects/project.mdx'), 'utf8').replace(/^---[\s\S]*?---\n/, '');
    const fm = [
      '---',
      `title: ${yamlString(values.title)}`,
      `slug: ${slug}`,
      `description: ${yamlString(lang === 'de' ? 'TODO: Kurzbeschreibung des Projekts (20–200 Zeichen).' : 'TODO: Short project description (20–200 characters).')}`,
      'status: completed',
      'visibility: public',
      'featured: false',
      `category: ${values.category ?? 'open-source'}`,
      'technologies: []',
      '# Success story fields — only verified facts (see docs/content-authoring.md)',
      'client:',
      `  industry: ${yamlString(lang === 'de' ? 'TODO: Branche' : 'TODO: industry')}`,
      'engagement: client',
      `challenge: ${yamlString('TODO')}`,
      `solution: ${yamlString('TODO')}`,
      'results: []',
      'draft: true',
      `language: ${lang}`,
      '---',
      '',
    ].join('\n');
    write('projects', slug, fm + body);
    break;
  }
  default:
    fail('usage: pnpm new project --lang de|en --title "…" (see docs/content-authoring.md)');
}
