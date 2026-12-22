/**
 * Maintenance mode: takes the whole site offline without touching DNS or the custom domain.
 * Owner decision 2026-12-22. While `MAINTENANCE_MODE` (wrangler.jsonc › vars) is "true", every request
 * is answered with 503 and a neutral notice; no page, asset or API is served. Switch back: set it to
 * "false" and deploy. See docs/deployment.md › Maintenance mode.
 */
const html = `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Vorübergehend nicht erreichbar · Temporarily unavailable</title>
<style>
  :root { color-scheme: light dark; }
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; font: 16px/1.6 system-ui, sans-serif;
         background: #fff; color: #0b1420; }
  @media (prefers-color-scheme: dark) { body { background: #05090f; color: #f8fafc; } }
  main { max-width: 32rem; padding: 2rem; text-align: center; }
  h1 { font-size: 1.375rem; margin: 0 0 .5rem; }
  p { margin: 0 0 1.5rem; opacity: .75; }
</style>
</head>
<body>
<main>
  <h1>Diese Website ist vorübergehend nicht erreichbar.</h1>
  <p lang="en">This website is temporarily unavailable.</p>
</main>
</body>
</html>
`;

export function maintenanceResponse(request: Request): Response {
  const headers = {
    'Cache-Control': 'no-store',
    'Retry-After': '86400',
    'X-Robots-Tag': 'noindex',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
    'X-Frame-Options': 'DENY',
    'Content-Type': 'text/html; charset=utf-8',
  };
  return new Response(request.method === 'HEAD' ? null : html, { status: 503, headers });
}
