// @ts-check
const { defineConfig } = require("@playwright/test");

module.exports = defineConfig({
  testDir: "tests/e2e",
  use: { baseURL: "http://localhost:4173", trace: "off" },
  webServer: { command: "npx http-server -p 4173 -s .", url: "http://localhost:4173", reuseExistingServer: true },
  projects: [{ name: "chromium", use: { browserName: "chromium" } }],
});
