import { defineConfig, devices } from '@playwright/test';

/** Dedicated port so portfolio capture does not reuse `next dev` on :3000. */
const PORT = Number(process.env.PLAYWRIGHT_PORTFOLIO_PORT ?? 3010);
/** Use localhost (not 127.0.0.1) so session cookies match NEXT_PUBLIC_API_URL on :3001. */
const baseURL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: './e2e',
  testMatch: 'capture-portfolio-screenshots.spec.ts',
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL,
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: process.env.CI
    ? undefined
    : {
        command: PORT === 3010 ? 'pnpm run start:portfolio' : `next start -p ${PORT}`,
        url: baseURL,
        reuseExistingServer: false,
        cwd: __dirname,
        timeout: 120_000,
        env: {
          ...process.env,
          API_PROXY_TARGET: process.env.API_PROXY_TARGET ?? 'http://localhost:3001',
        },
      },
});