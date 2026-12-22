const { defineConfig, devices } = require('@playwright/test');

const local = 'http://127.0.0.1:4173';
module.exports = defineConfig({
  webServer: process.env.BASE_URL ? undefined : {
    command: 'python3 -m http.server 4173 --bind 127.0.0.1',
    url: local,
    reuseExistingServer: false,
  },
  testDir: './tests/visual',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  retries: 1,
  reporter: [['html', { outputFolder: 'playwright-report', open: 'never' }], ['list']],
  use: {
    baseURL: (process.env.BASE_URL || local).replace(/\/+$/, '') + '/',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure'
  },
  projects: [
    { name: 'desktop-1920', use: { ...devices['Desktop Chrome'], viewport: { width: 1920, height: 1080 } } },
    { name: 'vertical-1440', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 2560 } } },
    { name: 'iphone', use: { ...devices['iPhone 15 Pro Max'] } }
  ],
  outputDir: 'test-results'
});
