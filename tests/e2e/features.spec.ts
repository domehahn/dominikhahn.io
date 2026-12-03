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

test.describe('blog (external)', () => {
  test('navigation links the AgenticStack blog in a new tab', async ({ page, isMobile }) => {
    await page.goto('/');
    if (isMobile) await page.locator('[data-menu-toggle], button[aria-controls="mobile-menu"]').first().click();
    const link = page.locator('header nav:visible a[href="https://www.agenticstack.eu/blog"]');
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', /noopener/);
  });

  test('old internal blog URLs return 404', async ({ request }) => {
    for (const path of ['/blog', '/en/blog', '/rss.xml']) {
      const res = await request.get(path);
      expect(res.status(), path).toBe(404);
    }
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
