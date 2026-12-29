import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));

// The browser target: the same screens as the desktop app, with the host
// adapter swapped. Output is a static site in installer/dist-web.
export default defineConfig({
  root: path("./web"),
  envDir: path("."),
  publicDir: path("./web/public"),
  resolve: {
    // src/platform/index.ts is the only file that imports "./desktop".
    alias: [{ find: /^\.\/desktop$/, replacement: path("./src/platform/web.ts") }],
  },
  server: { port: 1430, strictPort: true, fs: { allow: [path(".")] } },
  build: {
    target: "es2021",
    outDir: path("./dist-web"),
    emptyOutDir: true,
    rollupOptions: {
      // The second page is where Cloudflare's sign-in window lands.
      input: [path("./web/index.html"), path("./web/oauth/callback.html")],
    },
  },
});
