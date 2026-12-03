/**
 * Progressive enhancement for the contact form. Without JavaScript the form posts normally and the
 * Worker answers with a redirect to a static status page. With JavaScript it posts via fetch (same
 * origin, CSP connect-src 'self') and shows the result inline.
 */
type ApiResponse = { ok: true } | { ok: false; error: string; fields?: string[] };

export function initContactForm(): void {
  const form = document.querySelector<HTMLFormElement>('[data-contact-form]');
  if (!form) return;
  const status = form.querySelector<HTMLElement>('[data-contact-status]');
  const submit = form.querySelector<HTMLButtonElement>('[data-contact-submit]');
  const submitLabel = form.querySelector<HTMLElement>('[data-contact-submit-label]');
  const started = form.querySelector<HTMLInputElement>('[data-contact-started]');
  if (started) started.value = String(Date.now());

  const showStatus = (text: string, tone: 'success' | 'error') => {
    if (!status) return;
    status.textContent = text;
    status.hidden = false;
    status.classList.toggle('text-success', tone === 'success');
    status.classList.toggle('text-danger', tone === 'error');
    status.focus();
  };

  const markFields = (fields: string[]) => {
    for (const el of form.querySelectorAll<HTMLElement>('[data-error-for]')) {
      const name = el.dataset['errorFor'] ?? '';
      const invalid = fields.includes(name);
      el.hidden = !invalid;
      const control = form.elements.namedItem(name);
      if (control instanceof HTMLElement) control.setAttribute('aria-invalid', String(invalid));
    }
    const first = fields[0] ? form.elements.namedItem(fields[0]) : null;
    if (first instanceof HTMLElement) first.focus();
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.checkValidity()) {
      const invalid = [...form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea')]
        .filter((el) => !el.validity.valid)
        .map((el) => el.name);
      markFields(invalid);
      return;
    }
    markFields([]);
    const label = submitLabel?.textContent ?? '';
    if (submit) submit.disabled = true;
    if (submitLabel) submitLabel.textContent = form.dataset['sending'] ?? '…';
    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: new URLSearchParams(new FormData(form) as unknown as Record<string, string>),
        headers: { Accept: 'application/json' },
        credentials: 'same-origin',
      });
      const data = (await res.json().catch(() => ({ ok: false, error: 'error' }))) as ApiResponse;
      if (data.ok) {
        form.reset();
        if (started) started.value = String(Date.now());
        showStatus(form.dataset['statusSent'] ?? '', 'success');
      } else if (data.error === 'invalid') {
        showStatus(form.dataset['statusInvalid'] ?? '', 'error');
        markFields(data.fields ?? []);
      } else if (data.error === 'rate_limited') {
        showStatus(form.dataset['statusRateLimited'] ?? '', 'error');
      } else {
        showStatus(form.dataset['statusFailed'] ?? '', 'error');
      }
    } catch {
      showStatus(form.dataset['statusFailed'] ?? '', 'error');
    } finally {
      if (submit) submit.disabled = false;
      if (submitLabel) submitLabel.textContent = label;
    }
  });
}
