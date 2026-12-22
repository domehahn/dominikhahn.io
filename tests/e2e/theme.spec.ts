import { test, expect } from './fixtures';

test.describe('theme', () => {
  test('follows prefers-color-scheme without a stored choice', async ({ browser }) => {
    for (const scheme of ['dark', 'light'] as const) {
      const ctx = await browser.newContext({ colorScheme: scheme });
      const page = await ctx.newPage();
      await page.goto('/');
      await expect(page.locator('html')).toHaveAttribute('data-theme', scheme);
      await ctx.close();
    }
  });

  test('toggle switches theme, swaps logo variant and persists across pages', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'light');
    await expect(page.locator('header picture.logo-light:visible')).toHaveCount(1);
    await expect(page.locator('header picture.logo-dark:visible')).toHaveCount(0);
    await page.locator('[data-theme-toggle]').click();
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('header picture.logo-dark:visible')).toHaveCount(1);
    await expect(page.locator('header picture.logo-light:visible')).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('dark');
    await page.goto('/about');
    await expect(html).toHaveAttribute('data-theme', 'dark');
  });

  test('theme is applied before first paint (no flash)', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('theme', 'dark'));
    await page.emulateMedia({ colorScheme: 'light' });
    // Inspect the document state at DOMContentLoaded — before module scripts run.
    await page.addInitScript(() => {
      document.addEventListener('DOMContentLoaded', () => {
        (window as unknown as { __themeAtDcl: string | null }).__themeAtDcl = document.documentElement.getAttribute('data-theme');
      });
    });
    await page.goto('/');
    expect(await page.evaluate(() => (window as unknown as { __themeAtDcl: string | null }).__themeAtDcl)).toBe('dark');
    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bg).toBe('rgb(12, 14, 17)');
  });
});
