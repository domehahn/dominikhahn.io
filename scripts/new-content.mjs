#!/usr/bin/env node
// Content scaffolding. Creates MDX files with valid frontmatter — always as drafts.
//
//   pnpm new post    --lang de --title "Titel" [--template tutorial] [--category devsecops] [--series "Name" --order 1]
//   pnpm new project --lang de --title "Name"  [--category open-source]
//   pnpm new update  --lang de --project dominikhahn-io --title "Update-Titel"     (project development update)
//   pnpm new series  --lang de --series "Serienname" --titles "Teil 1|Teil 2|Teil 3" [--category agentic-ai]
//
// Templates live in content-templates/. See docs/content-authoring.md.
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
    template: { type: 'string', default: 'tutorial' },
    category: { type: 'string' },
    series: { type: 'string' },
    order: { type: 'string' },
    titles: { type: 'string' },
    project: { type: 'string' },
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

const today = new Date().toISOString().slice(0, 10);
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

function postFile({ title, template, category, series, order, relatedProjects = [] }) {
  const file = path.join(root, 'content-templates/blog', `${template}.mdx`);
  if (!existsSync(file)) fail(`unknown template "${template}" (see content-templates/blog)`);
  const body = readFileSync(file, 'utf8').replace(/^---[\s\S]*?---\n/, '');
  const slug = values.slug ?? slugify(title);
  const fm = [
    '---',
    `title: ${yamlString(title)}`,
    `slug: ${slug}`,
    `description: ${yamlString(lang === 'de' ? 'TODO: Kurzbeschreibung (20–200 Zeichen) für Übersicht und Suchmaschinen.' : 'TODO: Short description (20–200 characters) for listings and search engines.')}`,
    `publishedAt: ${today}`,
    'author: Dominik Hahn',
    `category: ${category ?? templateCategory(template)}`,
    'tags: []',
    ...(series ? [`series: ${yamlString(series)}`, `seriesOrder: ${order ?? 1}`] : []),
    `relatedProjects: [${relatedProjects.join(', ')}]`,
    'draft: true',
    'featured: false',
    `language: ${lang}`,
    '---',
    '',
  ].join('\n');
  return { slug, content: fm + body };
}

function templateCategory(template) {
  return (
    {
      'project-announcement': 'project-updates',
      'release-announcement': 'project-updates',
      'security-analysis': 'cybersecurity',
      'architecture-deep-dive': 'software-architecture',
      'engineering-retrospective': 'software-engineering',
      'research-article': 'artificial-intelligence',
      tutorial: 'software-engineering',
    }[template] ?? 'software-engineering'
  );
}

switch (kind) {
  case 'post': {
    if (!values.title) fail('--title is required');
    const { slug, content } = postFile({
      title: values.title,
      template: values.template,
      category: values.category,
      series: values.series,
      order: values.order,
    });
    write('blog', slug, content);
    break;
  }
  case 'update': {
    if (!values.title || !values.project) fail('--title and --project are required');
    const { slug, content } = postFile({
      title: values.title,
      template: 'project-announcement',
      category: 'project-updates',
      relatedProjects: [values.project],
    });
    write('blog', slug, content);
    break;
  }
  case 'series': {
    if (!values.series || !values.titles) fail('--series and --titles are required');
    values.titles.split('|').forEach((title, i) => {
      const { slug, content } = postFile({
        title: title.trim(),
        template: values.template,
        category: values.category,
        series: values.series,
        order: String(i + 1),
      });
      write('blog', slug, content);
    });
    break;
  }
  case 'project': {
    if (!values.title) fail('--title is required');
    const slug = values.slug ?? slugify(values.title);
    const body = readFileSync(path.join(root, 'content-templates/projects/project.mdx'), 'utf8').replace(/^---[\s\S]*?---\n/, '');
    const fm = [
      '---',
      `title: ${yamlString(values.title)}`,
      `slug: ${slug}`,
      `description: ${yamlString(lang === 'de' ? 'TODO: Kurzbeschreibung des Projekts (20–200 Zeichen).' : 'TODO: Short project description (20–200 characters).')}`,
      'status: concept',
      'visibility: public',
      'featured: false',
      `category: ${values.category ?? 'open-source'}`,
      'technologies: []',
      'draft: true',
      `language: ${lang}`,
      '---',
      '',
    ].join('\n');
    write('projects', slug, fm + body);
    break;
  }
  default:
    fail('usage: pnpm new <post|update|series|project> --lang de|en --title "…" (see docs/content-authoring.md)');
}
