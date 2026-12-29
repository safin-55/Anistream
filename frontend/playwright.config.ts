import { defineConfig } from '@playwright/test';

const baseURL =
  process.env.E2E_BASE_URL || 'http://localhost:3002';

// These tests create accounts and delete records, so keep them local.
for (const url of [
  baseURL,
  process.env.API_URL || 'http://127.0.0.1:3000'
]) {
  if (!['localhost', '127.0.0.1'].includes(new URL(url).hostname)) {
    throw new Error(`Browser tests only run locally, not on ${url}`);
  }
}

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  workers: 3,
  timeout: 120_000,
  expect: { timeout: 10_000 },
  reporter: 'list',
  use: {
    baseURL,
    // The bundled Chromium cannot play H.264, so use installed Chrome.
    channel: 'chrome',
    trace: 'retain-on-failure'
  },
  webServer: {
    // The dev server compiles pages on first use, which can stall
    // navigation in the other test windows. Test the real build.
    command: 'npm run build && npm run start -- -p 3002',
    url: `${baseURL}/login`,
    reuseExistingServer: Boolean(process.env.E2E_BASE_URL),
    timeout: 180_000
  }
});
