import { defineConfig, devices } from '@playwright/test';

/**
 * E2E tests run against the production build served by `wrangler dev`, i.e. with the real
 * Cloudflare static-asset routing, 404 handling and _headers (CSP etc.).
 * Run `pnpm build` first. Locally, set CHROME_PATH to use an installed Chrome instead of
 * the Playwright-managed browser.
 */
const port = Number(process.env['E2E_PORT'] ?? 8788);
const executablePath = process.env['CHROME_PATH'];

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 1 : 0,
  reporter: process.env['CI'] ? [['github'], ['html', { open: 'never' }]] : [['list']],
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    trace: 'retain-on-failure',
    ...(executablePath ? { launchOptions: { executablePath } } : {}),
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'], ...(executablePath ? { launchOptions: { executablePath } } : {}) } },
  ],
  webServer: {
    command: `pnpm exec wrangler dev --port ${port} --ip 127.0.0.1 --log-level warn --var MAINTENANCE_MODE:false`,
    url: `http://127.0.0.1:${port}/`,
    reuseExistingServer: !process.env['CI'],
    timeout: 60_000,
    env: { WRANGLER_SEND_METRICS: 'false' },
  },
});
