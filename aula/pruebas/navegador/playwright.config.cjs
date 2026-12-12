const { defineConfig, devices } = require("@playwright/test");
const port = Number(process.env.AULA_TEST_PORT || 4173);
const origin = `http://127.0.0.1:${port}`;

module.exports = defineConfig({
  testDir: ".",
  testMatch: "*.spec.cjs",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: "line",
  use: {
    baseURL: origin,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "escritorio-chromium",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1365, height: 900 } },
    },
    {
      name: "movil-pixel-chromium",
      use: { ...devices["Pixel 7"] },
    },
    {
      name: "escritorio-firefox",
      use: { browserName: "firefox", viewport: { width: 1365, height: 900 } },
    },
    {
      name: "escritorio-webkit",
      use: { browserName: "webkit", viewport: { width: 1365, height: 900 } },
    },
  ],
  webServer: {
    command: "node server.cjs",
    url: `${origin}/aula/laboratorio.html`,
    reuseExistingServer: !process.env.CI,
    timeout: 15_000,
  },
});
