import type { CloudflareConfig } from "cf/config";

export default {
  worker: {
    name: "chor-kradat",
    compatibilityDate: "2026-12-02",
    observability: {
      enabled: true,
      logs: {
        enabled: true,
        headSamplingRate: 1,
      },
      traces: {
        enabled: true,
        headSamplingRate: 0.1,
      },
    },
    assets: {
      notFoundHandling: "single-page-application",
    },
  },
} satisfies CloudflareConfig;
