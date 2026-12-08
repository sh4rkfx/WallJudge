import { defineConfig } from '@playwright/test';

/* Browser-Tests laufen gegen den Produktions-Build. */
export default defineConfig({
  testDir: 'tests/e2e',
  testMatch: '**/*.spec.mjs',
  fullyParallel: true,
  reporter: 'list',
  use: { baseURL: 'http://localhost:3210', locale: 'de-DE', timezoneId: 'Europe/Vienna' },
  webServer: { command: 'npx next build && npx next start -p 3210', url: 'http://localhost:3210/walljudge', reuseExistingServer: !process.env.CI, timeout: 180000 },
});
