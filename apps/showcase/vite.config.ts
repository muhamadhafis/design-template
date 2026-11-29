import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@registry": path.resolve(__dirname, "../../registry"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules")) {
            if (id.includes("xlsx") || id.includes("mammoth")) return "vendor-docs";
            if (id.includes("chart.js")) return "vendor-chart";
            if (id.includes("@radix-ui")) return "vendor-radix";
            if (id.includes("react") || id.includes("scheduler")) return "vendor-react";
          }
        },
      },
    },
  },
  server: {
    host: "127.0.0.1",
    port: 5180,
    strictPort: true,
    fs: {
      allow: [path.resolve(__dirname, "../..")],
    },
  },
});
