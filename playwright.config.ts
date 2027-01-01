import { defineConfig, devices } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const firefoxHome = join(import.meta.dirname, "node_modules", ".cache", "playwright-firefox-home");
if (process.platform === "darwin") {
  for (const directory of ["Downloads", "Library/Application Support", "Library/Caches"]) {
    mkdirSync(join(firefoxHome, directory), { recursive: true });
  }
}

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: "html",
  use: {
    baseURL: "http://localhost:5173",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },

  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "firefox",
      use: {
        ...devices["Desktop Firefox"],
        ...(process.platform === "darwin" && {
          launchOptions: {
            env: { ...process.env, CFFIXED_USER_HOME: firefoxHome },
          },
        }),
      },
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
    },
  ],

  webServer: {
    command: "npm run dev",
    url: "http://localhost:5173",
    reuseExistingServer: !process.env.CI,
  },
});
