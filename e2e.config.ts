import { web } from "@e2e-dev/web";

import { isolatedChromium } from "./chromium.mjs";

export default {
  projectId: "screenshot-frames",
  tests: "tests/**/*.e2e.ts",
  targets: [
    {
      name: "chromium",
      engine: web({ connect: { cdpEndpoint: () => isolatedChromium() } }),
      app: { url: "http://localhost:4801" },
    },
  ],
};
