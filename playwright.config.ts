import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: "en-GB",
    // Scroll-reveal and counters are disabled under reduced motion, which keeps
    // accessibility scans deterministic.
    reducedMotion: "reduce",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    {
      name: "mobile",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 360, height: 740 },
      },
    },
  ],
  webServer: {
    command: `pnpm build && pnpm start --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    // Test-only values: the webhook's signature check and the rate-limit salt.
    // DATABASE_URL is inherited from the environment; form tests skip without it.
    env: {
      SANITY_REVALIDATE_SECRET: "e2e-test-secret",
      RATE_LIMIT_SALT: "e2e-test-salt",
    },
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
  },
});
