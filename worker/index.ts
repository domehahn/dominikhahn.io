/**
 * Worker entry: serves the static site (Workers Static Assets) and one dynamic route, POST /api/contact.
 * Only /api/* reaches this code (`assets.run_worker_first` in wrangler.jsonc); everything else is served
 * by the asset layer exactly as before. Justification and threat model: docs/contact-form.md, SECURITY.md.
 */
import { maintenanceResponse } from './maintenance';
import { buildMail, CONTACT_FORM_ENABLED, isSameOrigin, LIMITS, parseSubmission, statusPath, wantsJson, type Lang } from './contact';

/** Minimal binding types (avoids pulling @cloudflare/workers-types into the Astro type check). */
interface Fetcher {
  fetch(request: Request): Promise<Response>;
}
interface RateLimit {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}
interface SendEmail {
  send(message: {
    from: string | { name: string; email: string };
    to: string;
    replyTo?: string;
    subject: string;
    text: string;
  }): Promise<{ messageId: string }>;
}

export interface Env {
  ASSETS: Fetcher;
  /** Cloudflare Email Service binding. Missing → the form reports "unavailable" and points to e-mail. */
  CONTACT_EMAIL?: SendEmail;
  /** Per client IP. */
  CONTACT_RATE_LIMIT_IP?: RateLimit;
  /** Global cap across all clients. */
  CONTACT_RATE_LIMIT_GLOBAL?: RateLimit;
  CONTACT_TO: string;
  CONTACT_FROM: string;
  SITE_NAME: string;
  /** "true" takes the whole site offline (503 for every path). See worker/maintenance.ts. */
  MAINTENANCE_MODE?: string;
}

type Outcome = 'sent' | 'invalid' | 'spam' | 'rate_limited' | 'forbidden' | 'unavailable' | 'error';

const SECURITY_HEADERS: Record<string, string> = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
  'Cross-Origin-Resource-Policy': 'same-origin',
};

const HTTP_STATUS: Record<Outcome, number> = {
  sent: 200,
  invalid: 422,
  spam: 200, // Do not tell bots that they were detected.
  rate_limited: 429,
  forbidden: 403,
  unavailable: 503,
  error: 502,
};

function respond(request: Request, lang: Lang, outcome: Outcome, fields: string[] = []): Response {
  const ok = outcome === 'sent' || outcome === 'spam';
  if (wantsJson(request)) {
    const headers = { ...SECURITY_HEADERS, 'Content-Type': 'application/json; charset=utf-8' };
    if (outcome === 'rate_limited') Object.assign(headers, { 'Retry-After': '60' });
    const body = ok ? { ok: true } : { ok: false, error: outcome, fields };
    return new Response(JSON.stringify(body), { status: HTTP_STATUS[outcome], headers });
  }
  // Classic form post (no JavaScript): Post/Redirect/Get to a static status page.
  const location = new URL(statusPath(lang, ok), request.url);
  if (!ok) location.searchParams.set('reason', outcome);
  return new Response(null, { status: 303, headers: { ...SECURITY_HEADERS, Location: location.toString() } });
}

async function handleContact(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405, headers: { ...SECURITY_HEADERS, Allow: 'POST' } });
  }
  if (!isSameOrigin(request)) return respond(request, 'de', 'forbidden');
  // Switched off: answer before the body is read, so no submitted data is processed.
  if (!CONTACT_FORM_ENABLED) return respond(request, 'de', 'unavailable');

  const type = request.headers.get('Content-Type') ?? '';
  if (!type.startsWith('application/x-www-form-urlencoded') && !type.startsWith('multipart/form-data')) {
    return new Response('Unsupported Media Type', { status: 415, headers: SECURITY_HEADERS });
  }
  const declared = Number(request.headers.get('Content-Length') ?? '0');
  if (declared > LIMITS.body) return new Response('Payload Too Large', { status: 413, headers: SECURITY_HEADERS });

  // Read with a hard cap even if Content-Length is missing or wrong.
  const raw = await request.arrayBuffer();
  if (raw.byteLength > LIMITS.body) return new Response('Payload Too Large', { status: 413, headers: SECURITY_HEADERS });

  let form: FormData;
  try {
    form = await new Request(request.url, { method: 'POST', headers: { 'Content-Type': type }, body: raw }).formData();
  } catch {
    return respond(request, 'de', 'invalid');
  }
  const lang: Lang = form.get('lang') === 'en' ? 'en' : 'de';

  // Rate limits run before validation so that probing is limited too. The IP is used only as an
  // in-memory counter key by Cloudflare's rate limiter; this Worker does not store or log it.
  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  if (env.CONTACT_RATE_LIMIT_IP && !(await env.CONTACT_RATE_LIMIT_IP.limit({ key: `ip:${ip}` })).success) {
    return respond(request, lang, 'rate_limited');
  }
  if (env.CONTACT_RATE_LIMIT_GLOBAL && !(await env.CONTACT_RATE_LIMIT_GLOBAL.limit({ key: 'global' })).success) {
    return respond(request, lang, 'rate_limited');
  }

  const parsed = parseSubmission(form);
  if (!parsed.ok) return parsed.reason === 'spam' ? respond(request, lang, 'spam') : respond(request, lang, 'invalid', parsed.fields);

  if (!env.CONTACT_EMAIL) return respond(request, lang, 'unavailable');
  const mail = buildMail(parsed.data, { from: env.CONTACT_FROM, to: env.CONTACT_TO, receivedAt: new Date(), site: env.SITE_NAME });
  try {
    await env.CONTACT_EMAIL.send(mail);
  } catch (err) {
    // Log only the error code/message, never the submitted content.
    const code = err instanceof Error ? ((err as { code?: string }).code ?? err.message) : 'unknown';
    console.error('contact: send failed', code);
    return respond(request, lang, 'error');
  }
  return respond(request, lang, 'sent');
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (env.MAINTENANCE_MODE === 'true') return maintenanceResponse(request);
    const url = new URL(request.url);
    if (url.pathname === '/api/contact') return handleContact(request, env);
    if (url.pathname.startsWith('/api/')) return new Response('Not Found', { status: 404, headers: SECURITY_HEADERS });
    return env.ASSETS.fetch(request);
  },
};
