// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

/**
 * Canonical production origin. Override with SITE_URL for preview deployments.
 * Keep in sync with src/config/site.ts (which reads import.meta.env.SITE).
 */
const site = process.env.SITE_URL ?? 'https://dominikhahn.io';

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'never',
  build: {
    // /about -> about.html; Cloudflare static assets serve it at /about without redirects.
    format: 'file',
    // External stylesheets only, so the CSP does not need hashes for <style> blocks.
    inlineStylesheets: 'never',
  },
  compressHTML: true,
  i18n: {
    defaultLocale: 'de',
    locales: ['de', 'en'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  integrations: [
    mdx(),
    sitemap({
      i18n: {
        defaultLocale: 'de',
        locales: { de: 'de-DE', en: 'en-US' },
      },
      // Legal pages are only indexed once their configuration is complete (see src/config/legal.ts).
      filter: (page) => !page.includes('/404') && !/\/contact\/(sent|failed)$/.test(page),
    }),
  ],
  markdown: {
    syntaxHighlight: {
      type: 'shiki',
      // Mermaid blocks are rendered client-side by src/scripts/mermaid.ts.
      excludeLangs: ['mermaid', 'math'],
    },
    shikiConfig: {
      themes: { light: 'github-light-high-contrast', dark: 'github-dark-dimmed' },
      defaultColor: false,
      wrap: false,
    },
  },
  prefetch: false,
  devToolbar: { enabled: false },
  vite: {
    plugins: [tailwindcss()],
    build: {
      // Never inline scripts/assets as data: URIs; keeps CSP strict (script-src 'self').
      assetsInlineLimit: 0,
    },
  },
});
