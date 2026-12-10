import { defineConfig } from "@playwright/test";
import config from "./playwright.config";
export default defineConfig({
  ...config,
  testMatch: "demo-checkout.spec.ts",
  use: { ...config.use, baseURL: "http://localhost:3001" },
  webServer: {
    command: "npm run start -- --port 3001 --hostname 127.0.0.1",
    url: "http://localhost:3001",
    reuseExistingServer: false,
    timeout: 60000,
    env: { CHECKOUT_MODE: "demo", SITE_URL: "http://localhost:3001" },
  },
});
