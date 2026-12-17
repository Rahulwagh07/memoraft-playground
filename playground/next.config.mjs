import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));

export default {
  devIndicators: false,
  turbopack: {
    root: path.join(dir, ".."),
    resolveAlias: {
      "../*.js": "../*.ts",
      "./utils.js": "../src/memory/utils.ts",
      "./store.js": "../src/memory/store.ts",
    },
  },
};
