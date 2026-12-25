import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  testMatch: "*.spec.ts",
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:3198",
    channel: process.platform === "win32" ? "msedge" : undefined,
  },
  webServer: {
    command: "npm run start -- -p 3198 -H 127.0.0.1",
    url: "http://127.0.0.1:3198",
  },
});
