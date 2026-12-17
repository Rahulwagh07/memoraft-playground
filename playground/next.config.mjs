import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));

export default {
  devIndicators: false,
  webpack(config) {
    config.resolve.extensionAlias = { ".js": [".ts", ".tsx", ".js"] };
    config.resolve.modules = [path.join(dir, "node_modules"), "node_modules"];
    return config;
  },
};
