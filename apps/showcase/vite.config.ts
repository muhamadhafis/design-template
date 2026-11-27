import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@registry": path.resolve(__dirname, "../../registry"),
    },
  },
  server: {
    host: true, // atau '0.0.0.0'
    port: 5174,
    fs: {
      allow: [path.resolve(__dirname, "../..")],
    },
  },
});
