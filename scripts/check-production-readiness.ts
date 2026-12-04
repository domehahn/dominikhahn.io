/**
 * Production readiness gate. Fails (exit 1) while mandatory configuration is missing.
 * Run before every production deployment: `pnpm check:production` (also enforced in .github/workflows/release.yml).
 * Uses Node's built-in TypeScript type stripping (Node >= 22.18).
 */
import { readFileSync } from 'node:fs';
import { legalIssues, legalOpenItems } from '../src/config/legal.ts';

const problems: string[] = [];

for (const issue of legalIssues()) problems.push(`legal.${issue.field}: ${issue.message}`);

// site.email is a plain literal in src/config/site.ts (that module also reads import.meta.env, so parse it).
const siteSource = readFileSync(new URL('../src/config/site.ts', import.meta.url), 'utf8');
if (/^\s*email:\s*null/m.test(siteSource)) problems.push('site.email: Kontakt-E-Mail ist nicht konfiguriert (src/config/site.ts).');

const profileSource = readFileSync(new URL('../src/config/profile.ts', import.meta.url), 'utf8');
if (/^\s*reviewed:\s*false/m.test(profileSource))
  problems.push('profile.reviewed: Profiltexte (Über mich) sind nicht vom Inhaber bestätigt (src/config/profile.ts).');

if (process.env['SHOW_DRAFTS'] === 'true')
  problems.push('SHOW_DRAFTS=true ist gesetzt — Produktions-Builds dürfen keine Entwürfe enthalten.');

const site = process.env['SITE_URL'] ?? 'https://dominikhahn.io';
if (new URL(site).origin !== 'https://dominikhahn.io')
  problems.push(`SITE_URL ist ${site}, erwartet https://dominikhahn.io für Produktion.`);

if (problems.length > 0) {
  console.error(`✖ Nicht produktionsbereit — ${problems.length} offene Punkte:\n`);
  for (const p of problems) console.error(`  • ${p}`);
  console.error('\nSiehe docs/legal-configuration.md.');
  process.exit(1);
}
const open = legalOpenItems();
if (open.length > 0) {
  console.warn(`⚠ ${open.length} zurückgestellte Punkte (blockieren nicht):`);
  for (const o of open) console.warn(`  • legal.${o.field}: ${o.message}`);
}
console.log('✔ Produktionsbereit: alle Pflichtangaben sind konfiguriert.');
