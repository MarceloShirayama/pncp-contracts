import { defineConfig } from '@playwright/test';

export default defineConfig({
  webServer: [
    {
      command: 'npm run dev',
      cwd: '../backend',
      port: 3001,
      timeout: 20000,
      reuseExistingServer: true,
    },
    {
      command: 'npm run dev',
      port: 5173,
      timeout: 20000,
      reuseExistingServer: true,
    },
  ],
  use: {
    baseURL: 'http://localhost:5173',
    headless: true,
  },
  testDir: './tests/smoke',
  retries: 1,
});
