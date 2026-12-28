import "dotenv/config";
import { resolve } from "node:path";
export default {
  build: { rollupOptions: { input: { home: resolve(process.cwd(), "index.html"), about: resolve(process.cwd(), "about/index.html"), generator: resolve(process.cwd(), "generator/index.html") } } },
  preview: { proxy: {} },
  server: {
    proxy: { "/api": "http://127.0.0.1:" + (process.env.PORT || 3001) },
  },
};
