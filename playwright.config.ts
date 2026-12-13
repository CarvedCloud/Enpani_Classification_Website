import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  reporter: "html",
  use: {
    baseURL: "http://127.0.0.1:3000",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      testIgnore: /tablet-navigation/,
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "mobile-chrome",
      testIgnore: /tablet-navigation/,
      use: { ...devices["Pixel 7"] },
    },
    {
      name: "android-tablet-portrait",
      testMatch: /tablet-navigation/,
      use: {
        browserName: "chromium",
        viewport: { width: 800, height: 1280 },
        hasTouch: true,
        isMobile: true,
      },
    },
    {
      name: "android-tablet-landscape",
      testMatch: /tablet-navigation/,
      use: {
        browserName: "chromium",
        viewport: { width: 1280, height: 800 },
        hasTouch: true,
        isMobile: true,
      },
    },
    {
      name: process.env.ENPANI_TEST_WEBKIT
        ? "ipad-portrait-webkit"
        : "ipad-portrait-chromium",
      testMatch: /tablet-navigation/,
      use: {
        ...devices["iPad (gen 7)"],
        browserName: process.env.ENPANI_TEST_WEBKIT ? "webkit" : "chromium",
      },
    },
    {
      name: process.env.ENPANI_TEST_WEBKIT
        ? "ipad-landscape-webkit"
        : "ipad-landscape-chromium",
      testMatch: /tablet-navigation/,
      use: {
        ...devices["iPad (gen 7) landscape"],
        browserName: process.env.ENPANI_TEST_WEBKIT ? "webkit" : "chromium",
      },
    },
  ],
  webServer: {
    command: process.env.ENPANI_E2E_PRODUCTION
      ? "npm start -- --hostname 127.0.0.1"
      : "npm run dev",
    url: "http://127.0.0.1:3000",
    reuseExistingServer: !process.env.CI,
  },
});
