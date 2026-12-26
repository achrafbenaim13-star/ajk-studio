import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end tests against the production build.
 *   npm run build && npm test
 * Uses the Google Chrome installed on the machine (channel "chrome"), so no browser
 * download is needed. Set BASE_URL to test an already running server or a deployment.
 */
const PORT = 3100;
const baseURL = process.env.BASE_URL ?? `http://localhost:${PORT}`;
const gpu = ['--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--use-angle=d3d11'];

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: {
    baseURL,
    channel: 'chrome',
    trace: 'retain-on-failure',
    launchOptions: { args: gpu },
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel: 'chrome', viewport: { width: 1440, height: 900 } } },
    {
      name: 'mobile',
      use: { ...devices['Pixel 7'], channel: 'chrome' },
      testIgnore: /preview\.spec/,
    },
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : { command: `npm run start -- -p ${PORT}`, url: `${baseURL}/en`, reuseExistingServer: true, timeout: 120_000 },
});
