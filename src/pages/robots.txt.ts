import type { APIRoute } from 'astro';

/** robots.txt — non-production builds (preview origins) are not indexable. */
export const GET: APIRoute = ({ site }) => {
  const origin = site ?? new URL('https://dominikhahn.io');
  const isProductionOrigin = origin.hostname === 'dominikhahn.io';
  const body = isProductionOrigin
    ? ['User-agent: *', 'Allow: /', 'Disallow: /pagefind/', '', `Sitemap: ${new URL('/sitemap-index.xml', origin).href}`, ''].join('\n')
    : ['User-agent: *', 'Disallow: /', ''].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
