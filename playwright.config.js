// Playwright-tests voor Eva's app. Draaien: npm test
// De app wordt geserveerd via een lokale server (niet file://), zodat localStorage blijft bij herladen.
// Lokaal stuurt de app nooit iets naar de echte Sheet: sync werkt alleen op de live host (github.io).
const { defineConfig, devices } = require("@playwright/test");
const PORT = 8765;
module.exports = defineConfig({
  testDir: "tests",
  timeout: 30_000,
  expect: { timeout: 5_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: process.env.CI ? 2 : 4,
  reporter: [["list"]],
  use: {
    baseURL: `http://127.0.0.1:${PORT}/`,
    viewport: { width: 390, height: 844 },
    locale: "nl-NL",
    timezoneId: "Europe/Amsterdam",
    trace: "off",
    ...(process.env.PW_CHROMIUM_PATH ? { launchOptions: { executablePath: process.env.PW_CHROMIUM_PATH } } : {}),
  },
  projects: [{ name: "telefoon", use: { browserName: "chromium" } }],
  webServer: {
    command: `python3 -m http.server ${PORT} --bind 127.0.0.1`,
    url: `http://127.0.0.1:${PORT}/index.html`,
    reuseExistingServer: true,
    stdout: "ignore",
    stderr: "ignore",
  },
});
