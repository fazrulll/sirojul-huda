import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const proxyTarget = process.env.VITE_PROXY_TARGET || "http://127.0.0.1/sirojul-huda";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": {
        target: proxyTarget,
        changeOrigin: true
      },
      "/uploads": {
        target: proxyTarget,
        changeOrigin: true
      }
    }
  },
  preview: {
    proxy: {
      "/api": {
        target: proxyTarget,
        changeOrigin: true
      },
      "/uploads": {
        target: proxyTarget,
        changeOrigin: true
      }
    }
  }
});
