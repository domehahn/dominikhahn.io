import { test, expect } from './fixtures';
import { CONTACT_FORM_ENABLED } from '../../worker/contact';

test.describe('success stories', () => {
  test('filters stories and syncs the URL', async ({ page }) => {
    await page.goto('/success-stories');
    const form = page.locator('[data-project-filters]');
    const items = page.locator('[data-project-item]');
    const total = await items.count();
    if (total === 0) {
      // Nothing published yet: the page shows the empty state instead of filters.
      await expect(form).toHaveCount(0);
      await expect(page.getByText('Die ersten Success Stories werden veröffentlicht')).toBeVisible();
      return;
    }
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
    const tech = (await page.locator('[data-project]').first().getAttribute('data-tech'))?.split(' ')[0];
    if (tech) {
      const withTech = await page.locator(`[data-project][data-tech~="${tech}"]`).count();
      await form.locator('select[name="tech"]').selectOption(tech);
      await expect(page.locator('[data-project-item]:visible')).toHaveCount(withTech);
    }
  });

  test('story detail page shows challenge, solution and engagement', async ({ page, consoleErrors }) => {
    await page.goto('/success-stories');
    const first = page.locator('[data-project] h3 a, [data-project] h2 a').first();
    test.skip((await first.count()) === 0, 'no success story published yet');
    const title = (await first.textContent())?.trim() ?? '';
    await first.click();
    await expect(page.locator('h1')).toHaveText(title);
    await expect(page.getByText(/Rahmen/)).toBeVisible();
    expect(consoleErrors).toEqual([]);
  });

  test('old /projects URLs return 404', async ({ request }) => {
    for (const path of ['/projects', '/en/projects']) expect((await request.get(path)).status(), path).toBe(404);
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

test.describe('contact form', () => {
  test('is switched off: no form, and the API accepts nothing', async ({ page, request, baseURL }) => {
    test.skip(CONTACT_FORM_ENABLED, 'contact form is enabled');
    await page.goto('/contact');
    await expect(page.locator('[data-contact-form]')).toHaveCount(0);
    await expect(page.getByRole('main').getByRole('link', { name: 'E-Mail schreiben' })).toBeVisible();
    const res = await request.post('/api/contact', {
      form: { name: 'Erika', email: 'erika@example.org', message: 'x'.repeat(30) },
      headers: { Origin: baseURL!, Accept: 'application/json' },
    });
    expect(res.status()).toBe(503);
  });

  test('validates on the server and sends a message through the Worker', async ({ page, consoleErrors }) => {
    test.skip(!CONTACT_FORM_ENABLED, 'contact form is switched off');
    await page.goto('/contact');
    const form = page.locator('[data-contact-form]');
    await form.getByLabel('Name').fill('Erika Mustermann');
    await form.getByLabel('E-Mail-Adresse').fill('erika@example.org');
    await form.getByLabel('Ihre Nachricht').fill('Hallo, ich hätte gern eine Einschätzung zu einem Projekt.');
    // The bot check rejects submissions faster than 3 s after page load.
    await page.waitForTimeout(3200);
    await form.getByRole('button', { name: 'Nachricht senden' }).click();
    await expect(form.locator('[data-contact-status]')).toContainText('Vielen Dank');
    await expect(form.getByLabel('Name')).toHaveValue('');
    expect(consoleErrors).toEqual([]);
  });

  test('the API rejects cross-origin posts', async ({ request }) => {
    const res = await request.post('/api/contact', {
      form: { name: 'Erika', email: 'erika@example.org', message: 'x'.repeat(30) },
      headers: { Origin: 'https://evil.example', Accept: 'application/json' },
    });
    expect(res.status()).toBe(403);
  });
});
