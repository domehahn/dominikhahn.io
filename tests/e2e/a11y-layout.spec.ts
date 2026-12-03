import AxeBuilder from '@axe-core/playwright';
import { test, expect } from './fixtures';

const pages = [
  '/',
  '/about',
  '/services/devsecops',
  '/projects',
  '/projects/dominikhahn-io',
  '/blog',
  '/blog/wie-diese-website-gebaut-ist',
  '/contact',
  '/impressum',
  '/en',
  '/en/blog/how-this-website-is-built',
];

test.describe('accessibility (axe-core, WCAG 2.2 A/AA rules)', () => {
  for (const theme of ['light', 'dark'] as const) {
    for (const path of pages) {
      test(`${path} [${theme}]`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
        await page.goto(path);
        await page.waitForLoadState('networkidle');
        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
          .analyze();
        const summary = results.violations.map(
          (v) =>
            `${v.id} (${v.impact}): ${v.nodes
              .map((n) => n.target.join(' '))
              .slice(0, 3)
              .join(' | ')}`,
        );
        expect(summary).toEqual([]);
      });
    }
  }

  test('search dialog is accessible when open', async ({ page }) => {
    await page.goto('/');
    await page.locator('[data-search-open]').first().click();
    await page.locator('#search-input').fill('Astro');
    await expect(page.locator('#search-results [role="option"]').first()).toBeVisible();
    const results = await new AxeBuilder({ page }).include('#search-dialog').analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });
});

test.describe('responsive layout', () => {
  const widths = [375, 768, 1024, 1440, 1920];
  for (const width of widths) {
    test(`no horizontal overflow at ${width}px`, async ({ page, isMobile }) => {
      test.skip(isMobile, 'viewport set explicitly');
      await page.setViewportSize({ width, height: 900 });
      for (const path of pages) {
        await page.goto(path);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow, `${path} @ ${width}px`).toBeLessThanOrEqual(0);
        const broken = await page.evaluate(() =>
          [...document.images]
            .filter((i) => i.complete && i.loading !== 'lazy' && i.naturalWidth === 0 && i.offsetParent !== null)
            .map((i) => i.src),
        );
        expect(broken, `${path} broken images`).toEqual([]);
      }
    });
  }
});
