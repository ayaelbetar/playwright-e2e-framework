import { defineConfig, devices } from '@playwright/test';

const isCI = !!process.env.CI;

/**
 * Two kinds of tests share one runner:
 *  - UI tests run against the SauceDemo store in desktop Chrome and a mobile viewport.
 *  - API tests run against the Restful Booker API and need no browser.
 * Both are public demo apps built for test practice.
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: isCI,
  // Retries on CI let us detect flaky tests: a test that fails and then passes is reported as "flaky".
  retries: isCI ? 2 : 0,
  workers: isCI ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 5_000 },
  reporter: isCI
    ? [['blob'], ['github'], ['json', { outputFile: 'results/results.json' }]]
    : [['list'], ['html', { open: 'never' }], ['json', { outputFile: 'results/results.json' }]],
  use: {
    testIdAttribute: 'data-test',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    { name: 'setup', testMatch: /auth\.setup\.ts/, use: { baseURL: 'https://www.saucedemo.com' } },
    {
      name: 'ui-chromium',
      testDir: './tests/ui',
      dependencies: ['setup'],
      use: { ...devices['Desktop Chrome'], baseURL: 'https://www.saucedemo.com' },
    },
    {
      name: 'ui-mobile',
      testDir: './tests/ui',
      dependencies: ['setup'],
      use: { ...devices['Pixel 7'], baseURL: 'https://www.saucedemo.com' },
    },
    {
      name: 'api',
      testDir: './tests/api',
      use: { baseURL: 'https://restful-booker.herokuapp.com', extraHTTPHeaders: { Accept: 'application/json' } },
    },
  ],
});
