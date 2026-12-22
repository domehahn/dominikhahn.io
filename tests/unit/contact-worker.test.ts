import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildMail, cleanLine, parseSubmission } from '../../worker/contact';
import worker, { type Env } from '../../worker/index';

// The endpoint is tested in both switch positions, independent of the current production setting.
const flag = vi.hoisted(() => ({ enabled: true }));
vi.mock('../../worker/contact', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../worker/contact')>()),
  get CONTACT_FORM_ENABLED() {
    return flag.enabled;
  },
}));
afterEach(() => {
  flag.enabled = true;
});

const NOW = 1_800_000_000_000;
const ORIGIN = 'https://dominikhahn.io';

function form(fields: Record<string, string>): FormData {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) f.set(k, v);
  return f;
}
const valid = {
  name: 'Erika Mustermann',
  email: 'erika@example.org',
  company: '',
  message: 'Hallo, ich hätte eine Frage zu einem Projekt.',
  lang: 'de',
  website: '',
  started: String(NOW - 10_000),
};

describe('parseSubmission', () => {
  it('accepts a valid submission', () => {
    const r = parseSubmission(form(valid), NOW);
    expect(r).toEqual({ ok: true, data: { name: valid.name, email: valid.email, company: '', message: valid.message, lang: 'de' } });
  });
  it('accepts a submission without the timing field (no JavaScript)', () => {
    expect(parseSubmission(form({ ...valid, started: '' }), NOW).ok).toBe(true);
  });
  it('reports invalid fields', () => {
    const r = parseSubmission(form({ ...valid, name: 'x', email: 'not-an-email', message: 'zu kurz' }), NOW);
    expect(r).toMatchObject({ ok: false, reason: 'invalid', fields: ['name', 'email', 'message'] });
  });
  it.each([
    ['honeypot filled', { website: 'https://spam.example' }],
    ['submitted too fast', { started: String(NOW - 500) }],
    ['garbage timestamp', { started: 'abc' }],
    ['link in name', { name: 'Buy now https://spam.example' }],
    ['too many links', { message: 'https://a.example https://b.example https://c.example www.d.example' }],
  ])('flags spam: %s', (_label, override) => {
    expect(parseSubmission(form({ ...valid, ...override }), NOW)).toMatchObject({ ok: false, reason: 'spam' });
  });
  it('rejects addresses with line breaks or angle brackets', () => {
    for (const email of ['a@b.de\nBcc: x@y.de', 'Evil <a@b.de>', 'a@b', 'a b@c.de']) {
      expect(parseSubmission(form({ ...valid, email }), NOW)).toMatchObject({ reason: 'invalid', fields: ['email'] });
    }
  });
});

describe('header injection', () => {
  it('cleanLine strips line breaks and control characters', () => {
    expect(cleanLine('Erika\r\nBcc: evil@example.org\u0000')).toBe('Erika Bcc: evil@example.org');
  });
  it('the subject never contains line breaks', () => {
    const r = parseSubmission(form({ ...valid, name: 'Erika\r\nBcc: evil@example.org' }), NOW);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const mail = buildMail(r.data, {
      from: 'kontaktformular@dominikhahn.io',
      to: 'info@dominikhahn.io',
      receivedAt: new Date(NOW),
      site: 'dominikhahn.io',
    });
    expect(mail.subject).not.toMatch(/[\r\n]/);
    expect(mail.replyTo).toBe(valid.email);
    expect(mail.to).toBe('info@dominikhahn.io');
  });
});

function env(overrides: Partial<Env> = {}) {
  const send = vi.fn(async () => ({ messageId: 'm1' }));
  const allow = { limit: vi.fn(async () => ({ success: true })) };
  const e: Env = {
    ASSETS: { fetch: vi.fn(async () => new Response('asset')) },
    CONTACT_EMAIL: { send },
    CONTACT_RATE_LIMIT_IP: allow,
    CONTACT_RATE_LIMIT_GLOBAL: allow,
    CONTACT_TO: 'info@dominikhahn.io',
    CONTACT_FROM: 'kontaktformular@dominikhahn.io',
    SITE_NAME: 'dominikhahn.io',
    ...overrides,
  };
  return { e, send };
}

function post(fields: Record<string, string>, headers: Record<string, string> = {}) {
  return new Request(`${ORIGIN}/api/contact`, {
    method: 'POST',
    body: new URLSearchParams(fields),
    headers: { Origin: ORIGIN, Accept: 'application/json', 'CF-Connecting-IP': '203.0.113.7', ...headers },
  });
}
const { started: _started, ...noTiming } = valid;

describe('worker /api/contact', () => {
  it('sends a valid submission and answers JSON', async () => {
    const { e, send } = env();
    const res = await worker.fetch(post(noTiming), e);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(send).toHaveBeenCalledOnce();
    expect(res.headers.get('Cache-Control')).toBe('no-store');
  });
  it('redirects classic form posts to the status page', async () => {
    const { e } = env();
    const res = await worker.fetch(post({ ...noTiming, lang: 'en' }, { Accept: 'text/html' }), e);
    expect(res.status).toBe(303);
    expect(res.headers.get('Location')).toBe(`${ORIGIN}/en/contact/sent`);
  });
  it('rejects cross-origin posts', async () => {
    const { e, send } = env();
    const res = await worker.fetch(post(noTiming, { Origin: 'https://evil.example' }), e);
    expect(res.status).toBe(403);
    expect(send).not.toHaveBeenCalled();
  });
  it('rejects other methods and content types', async () => {
    const { e } = env();
    expect((await worker.fetch(new Request(`${ORIGIN}/api/contact`), e)).status).toBe(405);
    const json = new Request(`${ORIGIN}/api/contact`, {
      method: 'POST',
      body: '{}',
      headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
    });
    expect((await worker.fetch(json, e)).status).toBe(415);
  });
  it('rejects oversized bodies', async () => {
    const { e, send } = env();
    const res = await worker.fetch(post({ ...noTiming, message: 'x'.repeat(20_000) }), e);
    expect(res.status).toBe(413);
    expect(send).not.toHaveBeenCalled();
  });
  it('enforces the rate limit before sending', async () => {
    const { e, send } = env({ CONTACT_RATE_LIMIT_IP: { limit: async () => ({ success: false }) } });
    const res = await worker.fetch(post(noTiming), e);
    expect(res.status).toBe(429);
    expect(send).not.toHaveBeenCalled();
  });
  it('answers spam with a fake success and sends nothing', async () => {
    const { e, send } = env();
    const res = await worker.fetch(post({ ...noTiming, website: 'x' }), e);
    expect(await res.json()).toEqual({ ok: true });
    expect(send).not.toHaveBeenCalled();
  });
  it('returns field errors for invalid input', async () => {
    const { e } = env();
    const res = await worker.fetch(post({ ...noTiming, email: 'nope' }), e);
    expect(res.status).toBe(422);
    expect(await res.json()).toEqual({ ok: false, error: 'invalid', fields: ['email'] });
  });
  it('reports a delivery failure without leaking details', async () => {
    const { e } = env({ CONTACT_EMAIL: { send: async () => Promise.reject(new Error('E_SENDER_DOMAIN_NOT_AVAILABLE')) } });
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const res = await worker.fetch(post(noTiming), e);
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ ok: false, error: 'error', fields: [] });
    expect(JSON.stringify(spy.mock.calls)).not.toContain(valid.message);
    spy.mockRestore();
  });
  it('sends nothing while the form is switched off', async () => {
    flag.enabled = false;
    const { e, send } = env();
    const json = await worker.fetch(post(noTiming), e);
    expect(json.status).toBe(503);
    expect(await json.json()).toEqual({ ok: false, error: 'unavailable', fields: [] });
    const classic = await worker.fetch(post(noTiming, { Accept: 'text/html' }), e);
    expect(classic.status).toBe(303);
    expect(classic.headers.get('Location')).toBe(`${ORIGIN}/contact/failed?reason=unavailable`);
    expect(send).not.toHaveBeenCalled();
  });
  it('maintenance mode answers every path with 503 and serves nothing else', async () => {
    const { e, send } = env({ MAINTENANCE_MODE: 'true' });
    for (const p of ['/', '/about', '/impressum', '/robots.txt', '/_astro/x.css']) {
      const res = await worker.fetch(new Request(`${ORIGIN}${p}`), e);
      expect(res.status, p).toBe(503);
      expect(res.headers.get('X-Robots-Tag')).toBe('noindex');
      expect(await res.text()).toContain('vorübergehend nicht erreichbar');
    }
    const api = await worker.fetch(post(noTiming), e);
    expect(api.status).toBe(503);
    expect(send).not.toHaveBeenCalled();
    expect(e.ASSETS.fetch).not.toHaveBeenCalled();
  });
  it('passes non-API requests to the static assets', async () => {
    const { e } = env();
    expect(await (await worker.fetch(new Request(`${ORIGIN}/about`), e)).text()).toBe('asset');
    expect((await worker.fetch(new Request(`${ORIGIN}/api/other`), e)).status).toBe(404);
  });
});
