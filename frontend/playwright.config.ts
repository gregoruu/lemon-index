import { defineConfig } from "@playwright/test";

const nextPort = 3517;
const fakeApiPort = 3518;

export default defineConfig({
  testDir: "e2e",
  use: {
    baseURL: `http://localhost:${nextPort}`,
  },
  webServer: [
    {
      command: "node e2e/fake-api.mts",
      port: fakeApiPort,
      env: {
        PORT: `${fakeApiPort}`,
      },
    },
    {
      command: `npm run start -- --port ${nextPort}`,
      port: nextPort,
      env: {
        API_BASE_URL: `http://localhost:${fakeApiPort}`,
      },
    },
  ],
});
