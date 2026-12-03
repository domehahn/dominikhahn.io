/**
 * Progressive enhancements for rendered Markdown/MDX:
 * - copy buttons + language labels on code blocks
 * - scrollable, focusable wrappers for tables
 * - anchor links on headings
 * - lazy Mermaid rendering (only loaded when a diagram exists)
 */
const isDe = () => document.documentElement.lang === 'de';

function enhanceCodeBlocks(root: HTMLElement): void {
  for (const pre of root.querySelectorAll<HTMLPreElement>('pre.astro-code')) {
    if (pre.parentElement?.classList.contains('code-block')) continue;
    const wrapper = document.createElement('div');
    wrapper.className = 'code-block';
    pre.replaceWith(wrapper);
    wrapper.appendChild(pre);
    // Make scrollable code reachable by keyboard.
    pre.tabIndex = 0;
    const lang = pre.dataset['language'];
    if (lang && lang !== 'plaintext') {
      const label = document.createElement('span');
      label.className = 'code-lang';
      label.textContent = lang;
      label.setAttribute('aria-hidden', 'true');
      wrapper.appendChild(label);
      pre.setAttribute('aria-label', `${isDe() ? 'Codebeispiel' : 'Code example'}: ${lang}`);
    }
    if (!navigator.clipboard) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'copy-code';
    const copyLabel = isDe() ? 'Code kopieren' : 'Copy code';
    const copiedLabel = isDe() ? 'Kopiert' : 'Copied';
    button.setAttribute('aria-label', copyLabel);
    button.innerHTML =
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>';
    button.addEventListener('click', async () => {
      const code = pre.querySelector('code')?.innerText ?? pre.innerText;
      try {
        await navigator.clipboard.writeText(code.replace(/\n$/, ''));
        button.dataset['copied'] = 'true';
        button.setAttribute('aria-label', copiedLabel);
        setTimeout(() => {
          button.dataset['copied'] = 'false';
          button.setAttribute('aria-label', copyLabel);
        }, 2000);
      } catch {
        /* clipboard denied — nothing to do */
      }
    });
    wrapper.appendChild(button);
  }
}

function enhanceTables(root: HTMLElement): void {
  for (const table of root.querySelectorAll<HTMLTableElement>('table')) {
    if (table.parentElement?.classList.contains('table-wrapper')) continue;
    const wrapper = document.createElement('div');
    wrapper.className = 'table-wrapper';
    wrapper.tabIndex = 0;
    wrapper.setAttribute('role', 'region');
    const caption = table.querySelector('caption')?.textContent;
    wrapper.setAttribute('aria-label', caption ?? (isDe() ? 'Tabelle' : 'Table'));
    table.replaceWith(wrapper);
    wrapper.appendChild(table);
  }
}

function enhanceHeadings(root: HTMLElement): void {
  for (const heading of root.querySelectorAll<HTMLHeadingElement>('h2[id], h3[id], h4[id]')) {
    if (heading.querySelector('.heading-anchor')) continue;
    const a = document.createElement('a');
    a.href = `#${heading.id}`;
    a.className = 'heading-anchor';
    a.textContent = '#';
    a.setAttribute('aria-label', `${isDe() ? 'Link zu' : 'Link to'}: ${heading.textContent ?? ''}`);
    heading.appendChild(a);
  }
}

async function renderMermaid(root: HTMLElement): Promise<void> {
  const blocks = Array.from(root.querySelectorAll<HTMLElement>('pre > code.language-mermaid'))
    .map((code) => code.parentElement)
    .filter((pre): pre is HTMLElement => pre !== null);
  for (const pre of blocks) pre.classList.add('mermaid');
  if (blocks.length === 0) return;
  const { default: mermaid } = await import('mermaid');
  const render = async () => {
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    // securityLevel 'strict': no click handlers / HTML labels; output is sanitized by DOMPurify.
    mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: dark ? 'dark' : 'neutral', fontFamily: 'inherit' });
    for (const [i, block] of blocks.entries()) {
      const source = block.dataset['source'] ?? block.textContent ?? '';
      block.dataset['source'] = source;
      try {
        const { svg } = await mermaid.render(`mermaid-${i}-${Date.now()}`, source);
        block.innerHTML = svg;
        block.dataset['rendered'] = 'true';
        block.tabIndex = 0; // keyboard-scrollable when the diagram is wider than the viewport
        block.setAttribute('role', 'img');
        block.setAttribute('aria-label', block.closest('figure')?.getAttribute('aria-label') ?? (isDe() ? 'Diagramm' : 'Diagram'));
      } catch {
        block.textContent = source;
      }
    }
  };
  await render();
  document.addEventListener('themechange', () => void render());
}

/** Loads Mermaid (large) only when a diagram approaches the viewport. */
function lazyMermaid(root: HTMLElement): void {
  const first = root.querySelector('pre > code.language-mermaid');
  if (!first) return;
  // The unrendered source block can overflow on small screens: keep it keyboard-scrollable.
  for (const code of root.querySelectorAll('pre > code.language-mermaid')) if (code.parentElement) code.parentElement.tabIndex = 0;
  if (!('IntersectionObserver' in window)) {
    void renderMermaid(root);
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        observer.disconnect();
        void renderMermaid(root);
      }
    },
    { rootMargin: '400px 0px' },
  );
  for (const code of root.querySelectorAll('pre > code.language-mermaid')) if (code.parentElement) observer.observe(code.parentElement);
}

export function enhanceArticle(): void {
  for (const root of document.querySelectorAll<HTMLElement>('[data-article]')) {
    enhanceCodeBlocks(root);
    enhanceTables(root);
    enhanceHeadings(root);
    lazyMermaid(root);
  }
}
