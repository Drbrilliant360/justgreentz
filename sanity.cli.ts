import { defineCliConfig } from "sanity/cli";
import { dataset, projectId } from "./src/sanity/env";

export default defineCliConfig({
  api: { projectId, dataset },
  typegen: {
    path: "./src/lib/sanity/**/*.{ts,tsx}",
    schema: "./src/lib/sanity/schema.json",
    generates: "./src/lib/sanity/types.ts",
  },
});
