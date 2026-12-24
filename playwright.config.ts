import { defineConfig } from '@playwright/test';

/* Runs against the built site, in the Chrome already on this computer. */
const port = 4399;
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  use: { baseURL: `http://localhost:${port}`, channel: 'chrome', viewport: { width: 390, height: 844 }, serviceWorkers: 'block' },
  webServer: { command: `npm run build && npm run preview -- --ignore-lock --port ${port}`, port }
});
