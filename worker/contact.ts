/**
 * Contact form logic, free of Worker globals so it can be unit-tested in Node.
 * See docs/contact-form.md for the design and SECURITY.md for the threat model.
 */

/**
 * Master switch for the contact form. `false` removes the form from the contact pages, makes
 * POST /api/contact answer "unavailable" without reading the submission, and adapts the privacy policy.
 * Switched off by the owner on 2026-12-17. See docs/contact-form.md.
 */
export const CONTACT_FORM_ENABLED: boolean = false;

export const LIMITS = {
  name: 100,
  email: 254,
  company: 120,
  message: 5000,
  minMessage: 20,
  /** Hard cap for the raw request body (bytes). */
  body: 16 * 1024,
  /** More links than this is treated as spam. */
  maxLinks: 3,
  /** Submissions faster than this after page load are treated as bots (only when the timing field is present). */
  minFillMs: 3000,
} as const;

export type Lang = 'de' | 'en';

export type FieldError = 'name' | 'email' | 'company' | 'message';

export interface ContactSubmission {
  name: string;
  email: string;
  company: string;
  message: string;
  lang: Lang;
}

export type ParseResult =
  | { ok: true; data: ContactSubmission }
  | { ok: false; reason: 'invalid'; fields: FieldError[]; lang: Lang }
  | { ok: false; reason: 'spam'; lang: Lang };

/** Pragmatic address check: one @, no whitespace/control/angle brackets, a dotted domain. */
const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;
// eslint-disable-next-line no-control-regex
const CONTROL_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const LINE_BREAK_RE = /[\r\n\u2028\u2029]+/g;
const LINK_RE = /(https?:\/\/|www\.)/gi;
const HAS_LINK_RE = /(https?:\/\/|www\.)/i;

/** Single-line value: no control characters or line breaks (prevents header injection), collapsed whitespace. */
export function cleanLine(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.replace(CONTROL_RE, '').replace(LINE_BREAK_RE, ' ').replace(/\s+/g, ' ').trim();
}

/** Multi-line value: normalised line endings, control characters removed. */
export function cleanText(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\r\n?/g, '\n').replace(CONTROL_RE, '').trim();
}

export function isValidEmail(value: string): boolean {
  return value.length <= LIMITS.email && EMAIL_RE.test(value);
}

/**
 * Validates a submitted form. `now` is injectable for tests.
 * Fields: name, email, company (optional), message, lang, website (honeypot), started (ms timestamp set by JS).
 */
export function parseSubmission(form: FormData, now: number = Date.now()): ParseResult {
  const lang: Lang = form.get('lang') === 'en' ? 'en' : 'de';

  // Honeypot: hidden from humans and assistive technology; bots tend to fill every field.
  if (cleanLine(form.get('website')) !== '') return { ok: false, reason: 'spam', lang };

  // Timing: set by the page script on load. Missing (no JS) is accepted; implausible values are not.
  const startedRaw = form.get('started');
  if (typeof startedRaw === 'string' && startedRaw !== '') {
    const started = Number(startedRaw);
    if (!Number.isFinite(started) || now - started < LIMITS.minFillMs || started > now + 60_000) {
      return { ok: false, reason: 'spam', lang };
    }
  }

  const name = cleanLine(form.get('name'));
  const email = cleanLine(form.get('email'));
  const company = cleanLine(form.get('company'));
  const message = cleanText(form.get('message'));

  const fields: FieldError[] = [];
  if (name.length < 2 || name.length > LIMITS.name) fields.push('name');
  if (!isValidEmail(email)) fields.push('email');
  if (company.length > LIMITS.company) fields.push('company');
  if (message.length < LIMITS.minMessage || message.length > LIMITS.message) fields.push('message');
  if (fields.length > 0) return { ok: false, reason: 'invalid', fields, lang };

  // Link spam: no links in the name, only a few in the message.
  const links = (message.match(LINK_RE) ?? []).length + (company.match(LINK_RE) ?? []).length;
  if (HAS_LINK_RE.test(name) || links > LIMITS.maxLinks) return { ok: false, reason: 'spam', lang };

  return { ok: true, data: { name, email, company, message, lang } };
}

export interface OutgoingMail {
  from: { name: string; email: string };
  to: string;
  replyTo: string;
  subject: string;
  text: string;
}

/** Builds a plain-text notification. Only Dominik receives mail; the sender never gets an automatic copy (no relay for spam). */
export function buildMail(data: ContactSubmission, opts: { from: string; to: string; receivedAt: Date; site: string }): OutgoingMail {
  const subject = `Kontaktanfrage über ${opts.site}: ${data.name}`.slice(0, 160);
  const lines = [
    `Neue Nachricht über das Kontaktformular auf ${opts.site}`,
    '',
    `Name:        ${data.name}`,
    `E-Mail:      ${data.email}`,
    `Unternehmen: ${data.company || '–'}`,
    `Sprache:     ${data.lang}`,
    `Eingang:     ${opts.receivedAt.toISOString()}`,
    '',
    '---',
    '',
    data.message,
    '',
    '---',
    'Antworten Sie direkt auf diese E-Mail, um der anfragenden Person zu antworten.',
  ];
  return {
    from: { name: `Kontaktformular ${opts.site}`, email: opts.from },
    to: opts.to,
    replyTo: data.email,
    subject,
    text: lines.join('\n'),
  };
}

/** True when the Origin header matches the request's own origin (blocks cross-site form posts). */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get('Origin');
  if (!origin) return false;
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

export function wantsJson(request: Request): boolean {
  return (request.headers.get('Accept') ?? '').includes('application/json');
}

export function statusPath(lang: Lang, ok: boolean): string {
  const base = lang === 'en' ? '/en/contact' : '/contact';
  return `${base}/${ok ? 'sent' : 'failed'}`;
}
