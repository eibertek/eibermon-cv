import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests/world",
  timeout: 180000,
  expect: { timeout: 45000 },
  workers: 1,
  webServer: {
    command: "node_modules/.bin/next start -H 127.0.0.1 -p 3250",
    url: "http://127.0.0.1:3250/world",
  },
  use: {
    baseURL: "http://127.0.0.1:3250",
    launchOptions: {
      executablePath: process.env.CHROMIUM_PATH,
      args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
    },
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1280, height: 720 } } },
    {
      name: "mobile",
      use: {
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
});
