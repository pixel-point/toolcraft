import { defineConfig, devices } from "@playwright/test";

import { findAvailablePort, readPreferredPort } from "./scripts/toolcraft-port.mjs";

const preferredPort = readPreferredPort(["TOOLCRAFT_TEST_PORT", "TOOLCRAFT_PORT", "PORT"]);
const testPort = await findAvailablePort(preferredPort);
const testBaseUrl = `http://127.0.0.1:${testPort}`;

export default defineConfig({
  testDir: "./e2e",
  timeout: 30_000,
  expect: {
    timeout: 5_000,
  },
  fullyParallel: true,
  reporter: [["list"]],
  use: {
    ...devices["Desktop Chrome"],
    baseURL: testBaseUrl,
    viewport: { height: 760, width: 1280 },
  },
  webServer: {
    command: `pnpm exec vite dev --host 127.0.0.1 --port ${testPort} --strictPort`,
    reuseExistingServer: true,
    timeout: 60_000,
    url: testBaseUrl,
  },
});
