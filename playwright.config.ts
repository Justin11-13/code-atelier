import { defineConfig } from "@playwright/test";
import { resolve } from "node:path";
export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 90000,
  expect: { timeout: 15000 },
  fullyParallel: false,
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:5174",
    channel: "chrome",
    headless: true,
    viewport: { width: 1440, height: 900 },
    // Existing theme-switching tests start from an explicit light preference.
    // default-theme.spec.ts overrides this fixture to verify product defaults.
    storageState: {
      cookies: [],
      origins: [{
        origin: "http://127.0.0.1:5174",
        localStorage: [{ name: "atelier-theme", value: "light" }],
      }],
    },
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
    launchOptions: {
      downloadsPath: resolve(".cache/downloads"),
      args: [
        "--enable-webgl",
        "--ignore-gpu-blocklist",
        "--use-angle=swiftshader",
        "--enable-unsafe-swiftshader",
      ],
    },
  },
  webServer: {
    command: "pnpm dev --port 5174",
    url: "http://127.0.0.1:5174",
    reuseExistingServer: true,
    timeout: 60000,
  },
});
