import { defineConfig } from '@playwright/test';

/**
 * SE302 Course Project, Group G03: https://bazzar.ba/ (live online store, guest flow only).
 *
 * bazzar.ba sits behind Cloudflare. Its firewall answers the headless Chromium shell
 * (user agent "HeadlessChrome") with HTTP 403, so the Chromium project runs headed:
 * a normal browser window with its own user agent. CI wraps it in xvfb-run.
 * No user-agent spoofing, stealth plugin or challenge solving is used anywhere.
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1, // one browser at a time: this is a live store, keep the load minimal
  retries: 0, // a retry must not hide a failure or count a case twice
  forbidOnly: !!process.env.CI,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['json', { outputFile: 'test-results/results.json' }],
  ],
  use: {
    baseURL: 'https://bazzar.ba',
    locale: 'bs-BA',
    timezoneId: 'Europe/Sarajevo',
    viewport: { width: 1366, height: 900 },
    navigationTimeout: 45_000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium', headless: false } },
    { name: 'firefox', use: { browserName: 'firefox' } },
  ],
});
