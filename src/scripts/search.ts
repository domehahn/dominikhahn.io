/**
 * Static full-text search powered by Pagefind. The index is generated at build time
 * (`pagefind --site dist`) and queried entirely in the browser — no external requests.
 */
interface PagefindResultData {
  url: string;
  excerpt: string;
  meta: { title?: string };
}
interface PagefindResult {
  data: () => Promise<PagefindResultData>;
}
interface Pagefind {
  options: (opts: Record<string, unknown>) => Promise<void>;
  search: (query: string) => Promise<{ results: PagefindResult[] }>;
  debouncedSearch?: (query: string, opts?: unknown, ms?: number) => Promise<{ results: PagefindResult[] } | null>;
}

let pagefind: Pagefind | null = null;
let loadFailed = false;

async function loadPagefind(): Promise<Pagefind | null> {
  if (pagefind || loadFailed) return pagefind;
  try {
    const path = '/pagefind/pagefind.js';
    pagefind = (await import(/* @vite-ignore */ path)) as Pagefind;
    await pagefind.options({ excerptLength: 24 });
    return pagefind;
  } catch {
    loadFailed = true;
    return null;
  }
}

/** Renders a Pagefind excerpt (escaped text with <mark> tags) without using innerHTML. */
export function renderExcerpt(excerpt: string, target: HTMLElement): void {
  const parts = excerpt.split(/(<mark>|<\/mark>)/);
  let inMark = false;
  const decode = (s: string) => {
    const doc = new DOMParser().parseFromString(`<!doctype html><body>${s.replace(/</g, '&lt;')}`, 'text/html');
    return doc.body.textContent ?? '';
  };
  for (const part of parts) {
    if (part === '<mark>') {
      inMark = true;
      continue;
    }
    if (part === '</mark>') {
      inMark = false;
      continue;
    }
    if (!part) continue;
    const text = document.createTextNode(decode(part));
    if (inMark) {
      const mark = document.createElement('mark');
      mark.appendChild(text);
      target.appendChild(mark);
    } else target.appendChild(text);
  }
}

export function initSearch(): void {
  const dialog = document.getElementById('search-dialog') as HTMLDialogElement | null;
  const input = document.getElementById('search-input') as HTMLInputElement | null;
  const list = document.getElementById('search-results') as HTMLUListElement | null;
  const status = document.getElementById('search-status');
  if (!dialog || !input || !list || !status) return;

  const i18n = dialog.dataset;
  let active = -1;
  let seq = 0;
  let opener: HTMLElement | null = null;

  const options = () => Array.from(list.querySelectorAll<HTMLAnchorElement>('[role="option"]'));

  const setActive = (index: number) => {
    const opts = options();
    if (opts.length === 0) {
      active = -1;
      input.removeAttribute('aria-activedescendant');
      return;
    }
    active = (index + opts.length) % opts.length;
    opts.forEach((o, i) => o.setAttribute('aria-selected', String(i === active)));
    const current = opts[active];
    if (current) {
      input.setAttribute('aria-activedescendant', current.id);
      current.scrollIntoView({ block: 'nearest' });
    }
  };

  const open = async () => {
    opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!dialog.open) dialog.showModal();
    input.focus();
    input.select();
    if (!pagefind) status.textContent = i18n['i18nLoading'] ?? '';
    const pf = await loadPagefind();
    status.textContent = pf ? (input.value ? status.textContent : (i18n['i18nHint'] ?? '')) : (i18n['i18nUnavailable'] ?? '');
  };

  const close = () => {
    dialog.close();
  };

  dialog.addEventListener('close', () => {
    opener?.focus();
  });

  const runSearch = async (query: string) => {
    const mySeq = ++seq;
    const pf = await loadPagefind();
    if (!pf) {
      status.textContent = i18n['i18nUnavailable'] ?? '';
      return;
    }
    if (!query.trim()) {
      list.replaceChildren();
      input.setAttribute('aria-expanded', 'false');
      status.textContent = i18n['i18nHint'] ?? '';
      setActive(-1);
      return;
    }
    const search = await pf.search(query);
    const data = await Promise.all(search.results.slice(0, 10).map((r) => r.data()));
    if (mySeq !== seq) return; // a newer query superseded this one

    const items = data.map((d, i) => {
      const li = document.createElement('li');
      li.setAttribute('role', 'presentation');
      const a = document.createElement('a');
      a.href = d.url.replace(/\.html$/, '').replace(/\/index$/, '') || '/';
      a.id = `search-option-${i}`;
      a.className = 'search-result';
      a.setAttribute('role', 'option');
      a.setAttribute('aria-selected', 'false');
      a.tabIndex = -1;
      const title = document.createElement('span');
      title.className = 'block font-display font-semibold';
      title.textContent = d.meta.title ?? d.url;
      const excerpt = document.createElement('span');
      excerpt.className = 'mt-1 block text-sm text-fg-muted';
      renderExcerpt(d.excerpt, excerpt);
      a.append(title, excerpt);
      li.append(a);
      return li;
    });
    list.replaceChildren(...items);
    input.setAttribute('aria-expanded', String(items.length > 0));
    status.textContent = items.length ? `${search.results.length} ${i18n['i18nResults'] ?? ''}` : `${i18n['i18nEmpty'] ?? ''} „${query}“`;
    setActive(items.length ? 0 : -1);
  };

  let timer: ReturnType<typeof setTimeout> | undefined;
  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => void runSearch(input.value), 120);
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive(active + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive(active - 1);
    } else if (e.key === 'Escape') {
      // type=search would only clear the field on the first Escape; close the dialog directly.
      e.preventDefault();
      close();
    } else if (e.key === 'Enter') {
      const current = options()[active];
      if (current) {
        e.preventDefault();
        window.location.href = current.href;
      }
    }
  });

  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) close(); // click on backdrop
  });
  dialog.querySelector('[data-search-close]')?.addEventListener('click', close);

  for (const btn of document.querySelectorAll<HTMLElement>('[data-search-open]')) {
    btn.addEventListener('click', () => void open());
  }

  document.addEventListener('keydown', (e) => {
    const target = e.target as HTMLElement | null;
    const typing = target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
    if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
      e.preventDefault();
      void open();
    }
  });
}
