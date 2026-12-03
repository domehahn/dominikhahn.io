/** Client-side project filtering. The full list is rendered statically; JS only hides items. */
export function initProjectFilters(): void {
  const form = document.querySelector<HTMLFormElement>('[data-project-filters]');
  const items = Array.from(document.querySelectorAll<HTMLElement>('[data-project-item]'));
  const status = document.querySelector<HTMLElement>('[data-filter-status]');
  const empty = document.querySelector<HTMLElement>('[data-filter-empty]');
  if (!form || items.length === 0) return;
  form.hidden = false;

  const params = new URLSearchParams(window.location.search);
  for (const name of ['category', 'tech', 'status']) {
    const select = form.elements.namedItem(name);
    const value = params.get(name);
    if (select instanceof HTMLSelectElement && value && [...select.options].some((o) => o.value === value)) select.value = value;
  }

  const apply = () => {
    const data = new FormData(form);
    const category = String(data.get('category') ?? '');
    const tech = String(data.get('tech') ?? '');
    const state = String(data.get('status') ?? '');
    let visible = 0;
    for (const item of items) {
      const card = item.querySelector<HTMLElement>('[data-project]');
      if (!card) continue;
      const match =
        (!category || card.dataset['category'] === category) &&
        (!state || card.dataset['status'] === state) &&
        (!tech || (card.dataset['tech'] ?? '').split(' ').includes(tech));
      item.hidden = !match;
      if (match) visible++;
    }
    if (status) status.textContent = `${visible} / ${items.length} ${status.dataset['label'] ?? ''}`;
    if (empty) empty.hidden = visible > 0;

    const url = new URL(window.location.href);
    for (const [k, v] of [
      ['category', category],
      ['tech', tech],
      ['status', state],
    ] as const) {
      if (v) url.searchParams.set(k, v);
      else url.searchParams.delete(k);
    }
    history.replaceState(null, '', url);
  };

  form.addEventListener('change', apply);
  form.addEventListener('reset', () => setTimeout(apply, 0));
  form.addEventListener('submit', (e) => e.preventDefault());
  apply();
}
