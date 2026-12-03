import { test, expect } from './fixtures';

test.describe('projects', () => {
  test('filters projects and syncs the URL', async ({ page }) => {
    await page.goto('/projects');
    const form = page.locator('[data-project-filters]');
    const items = page.locator('[data-project-item]');
    const total = await items.count();
    expect(total).toBeGreaterThan(0);
    if (total < 2) {
      // Filters are only rendered when there is more than one published project.
      await expect(form).toHaveCount(0);
      return;
    }
    await expect(form).toBeVisible();
    // Derived from the rendered cards so the test does not depend on how many projects are published.
    const category = await page.locator('[data-project]').first().getAttribute('data-category');
    expect(category).toBeTruthy();
    const inCategory = await page.locator(`[data-project][data-category="${category}"]`).count();
    await form.locator('select[name="category"]').selectOption(category!);
    await expect(page).toHaveURL(new RegExp(`category=${category}`));
    await expect(page.locator('[data-project-item]:visible')).toHaveCount(inCategory);
    await expect(page.locator('[data-filter-status]')).toContainText(`${inCategory} / ${total}`);
    await form.getByRole('button', { name: 'Filter zurücksetzen' }).click();
    await expect(page.locator('[data-project-item]:visible')).toHaveCount(total);
    const withAstro = await page.locator('[data-project][data-tech~="astro"]').count();
    await form.locator('select[name="tech"]').selectOption('astro');
    await expect(page.locator('[data-project-item]:visible')).toHaveCount(withAstro);
  });

  test('project detail page shows status and external link', async ({ page, consoleErrors }) => {
    await page.goto('/projects/dominikhahn-io');
    await expect(page.locator('h1')).toHaveText('dominikhahn.io');
    await expect(page.locator('a[href="https://github.com/domehahn/dominikhahn.io"]').first()).toHaveAttribute('rel', /noopener/);
    expect(consoleErrors).toEqual([]);
  });
});

test.describe('blog', () => {
  test('article renders TOC, code copy buttons, table wrapper and Mermaid diagram', async ({ page, consoleErrors, isMobile }) => {
    await page.goto('/blog/wie-diese-website-gebaut-ist');
    if (!isMobile) await expect(page.locator('aside nav.toc a').first()).toBeVisible();
    await expect(page.locator('.code-block .copy-code').first()).toBeVisible();
    await expect(page.locator('.table-wrapper[role="region"]')).toHaveCount(1);
    // Mermaid loads lazily when the diagram approaches the viewport.
    await page.locator('pre > code.language-mermaid, pre.mermaid').first().scrollIntoViewIfNeeded();
    await expect(page.locator('pre.mermaid[data-rendered="true"] svg')).toBeVisible({ timeout: 10_000 });
    expect(consoleErrors).toEqual([]);
  });

  test('category and tag pages list the article', async ({ page }) => {
    await page.goto('/blog/category/software-architecture');
    await expect(page.getByRole('link', { name: /Wie diese Website gebaut ist/ })).toBeVisible();
    await page.goto('/blog/tag/astro');
    await expect(page.getByRole('link', { name: /Wie diese Website gebaut ist/ })).toBeVisible();
  });

  test('RSS feed is served as XML', async ({ request }) => {
    const res = await request.get('/rss.xml');
    expect(res.status()).toBe(200);
    expect(await res.text()).toContain('<rss');
  });
});

test.describe('search', () => {
  test('opens with keyboard, finds content, navigates with arrow keys', async ({ page, isMobile, consoleErrors }) => {
    await page.goto('/');
    if (isMobile) await page.locator('[data-search-open]').first().click();
    else await page.keyboard.press('Control+k');
    const dialog = page.locator('#search-dialog');
    await expect(dialog).toBeVisible();
    const input = page.locator('#search-input');
    await expect(input).toBeFocused();
    await input.fill('Cloudflare');
    const options = page.locator('#search-results [role="option"]');
    await expect(options.first()).toBeVisible({ timeout: 10_000 });
    await expect(options.first().locator('mark').first()).toBeVisible();
    await expect(input).toHaveAttribute('aria-activedescendant', 'search-option-0');
    await input.press('ArrowDown');
    await expect(options.nth(1)).toHaveAttribute('aria-selected', 'true');
    await input.press('Escape');
    await expect(dialog).toBeHidden();
    expect(consoleErrors).toEqual([]);
  });

  test('shows an empty state', async ({ page }) => {
    await page.goto('/en');
    await page.locator('[data-search-open]').first().click();
    await page.locator('#search-input').fill('zzzqqqxxyy');
    await expect(page.locator('#search-status')).toContainText('No results');
  });
});

test.describe('security headers', () => {
  test('responses carry the security headers from _headers', async ({ request }) => {
    const res = await request.get('/');
    const h = res.headers();
    expect(h['content-security-policy']).toContain("default-src 'self'");
    expect(h['content-security-policy']).toContain("frame-ancestors 'none'");
    expect(h['x-content-type-options']).toBe('nosniff');
    expect(h['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(h['permissions-policy']).toContain('camera=()');
    expect(h['strict-transport-security']).toContain('max-age=');
  });
});
