import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 30000,
  fullyParallel: false,
  retries: 0,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:5180",
    trace: "on-first-retry",
    launchOptions: {
      executablePath: process.env.BRAVE_BIN || "/usr/bin/brave-browser",
      args: [
        "--disable-brave-extension",
        "--disable-component-extensions-with-background-pages",
        "--no-sandbox",
        "--disable-setuid-sandbox",
      ],
    },
  },
  projects: [
    {
      name: "brave",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: "npm run dev",
    url: "http://127.0.0.1:5180",
    reuseExistingServer: true,
    timeout: 30000,
  },
});
