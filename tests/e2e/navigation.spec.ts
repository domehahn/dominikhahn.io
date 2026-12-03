import { test, expect } from './fixtures';

const pages = [
  '/',
  '/about',
  '/services',
  '/services/agentic-ai',
  '/success-stories',
  '/contact',
  '/impressum',
  '/datenschutz',
  '/en',
  '/en/success-stories',
];

test.describe('pages render', () => {
  for (const path of pages) {
    test(`${path} renders with one h1 and no errors`, async ({ page, consoleErrors }) => {
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('header nav:visible, header [data-menu-toggle]:visible').first()).toBeVisible();
      expect(consoleErrors).toEqual([]);
    });
  }

  test('unknown routes return the 404 page with status 404', async ({ page }) => {
    const res = await page.goto('/this-page-does-not-exist');
    expect(res?.status()).toBe(404);
    await expect(page.locator('h1')).toHaveText('Seite nicht gefunden');
  });

  test('trailing slash redirects to the canonical URL', async ({ page }) => {
    await page.goto('/about/');
    expect(new URL(page.url()).pathname).toBe('/about');
  });
});

test.describe('navigation', () => {
  test('desktop navigation marks the current page', async ({ page, isMobile }) => {
    test.skip(isMobile, 'desktop only');
    await page.goto('/services');
    const current = page.locator('header nav:visible a[aria-current="page"]');
    await expect(current).toHaveText('Leistungen');
    await page.locator('header nav:visible').getByRole('link', { name: 'Success Stories' }).click();
    await expect(page).toHaveURL(/\/success-stories$/);
  });

  test('mobile menu opens, traps nothing and closes with Escape', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'mobile only');
    await page.goto('/');
    const toggle = page.locator('[data-menu-toggle]');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const menu = page.locator('#mobile-menu');
    await expect(menu).toBeVisible();
    await expect(menu.getByRole('link', { name: 'Home' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(toggle).toBeFocused();
    await toggle.click();
    await menu.getByRole('link', { name: 'Kontakt' }).click();
    await expect(page).toHaveURL(/\/contact$/);
  });

  test('skip link moves focus to main content', async ({ page, isMobile }) => {
    test.skip(isMobile, 'keyboard test on desktop');
    await page.goto('/about');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Zum Inhalt springen' });
    await expect(skip).toBeFocused();
    await expect(skip).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#main$/);
  });
});

test.describe('language switching', () => {
  test('switches between German and English equivalents', async ({ page }) => {
    await page.goto('/services/devsecops');
    await expect(page.locator('html')).toHaveAttribute('lang', 'de');
    await page.locator('[data-lang-switch]').click();
    await expect(page).toHaveURL(/\/en\/services\/devsecops$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await page.locator('[data-lang-switch]').click();
    await expect(page).toHaveURL(/\/services\/devsecops$/);
  });

  test('success stories switch to their English counterpart', async ({ page }) => {
    await page.goto('/success-stories');
    await page.locator('[data-lang-switch]').click();
    await expect(page).toHaveURL(/\/en\/success-stories$/);
  });
});
