import path from "path";
import { createRequire } from "module";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import svgr from "vite-plugin-svgr";
import type { Plugin } from "vite";
import { handleLocalMemberSnapshot } from "../src/localPortal/snapshotMiddleware.mts";

const require = createRequire(import.meta.url);
const svgrConfig = require("./svgr.config.js");

const configDir = import.meta.dirname;
const rootDir = path.resolve(configDir, "..");
const srcDir = path.join(rootDir, "src");

function localMemberSnapshotPlugin(): Plugin {
  return {
    name: "local-member-snapshot",
    configureServer(server) {
      server.middlewares.use("/__local-portal/member-snapshot", (req, res, next) => {
        if (req.method !== "GET") {
          next();
          return;
        }
        handleLocalMemberSnapshot(req, res, path.join(rootDir, ".local-portal/member-snapshot.json"));
      });
    },
  };
}

export default defineConfig(({ mode }) => ({
  root: rootDir,
  publicDir: path.join(rootDir, "public"),
  plugins: [
    react(),
    svgr({
      svgrOptions: svgrConfig,
    }),
    localMemberSnapshotPlugin(),
  ],
  css: {
    postcss: path.join(configDir, "postcss.config.js"),
  },
  resolve: {
    alias: {
      "@": srcDir,
      "@auth": path.join(srcDir, "Components/Portal/Auth"),
      "@images": path.join(srcDir, "Assets/Images"),
      "@vectors": path.join(srcDir, "Assets/Vectors"),
      "@tabs": path.join(srcDir, "Components/Portal/Tabs"),
      "@portal": path.join(srcDir, "Components/Portal"),
      "@landing": path.join(srcDir, "Components/Landing"),
    },
  },
  define: {
    "import.meta.env.VITE_PORTAL_DEMO": JSON.stringify(process.env.REACT_APP_PORTAL_DEMO || "false"),
    "import.meta.env.VITE_PORTAL_LIVE": JSON.stringify(process.env.REACT_APP_PORTAL_LIVE || "false"),
    "process.env.NODE_ENV": JSON.stringify(mode === "production" ? "production" : "development"),
  },
  server: {
    host: "127.0.0.1",
    port: Number(process.env.PORT) || 3000,
    strictPort: false,
  },
  build: {
    outDir: path.join(rootDir, "build"),
    emptyOutDir: true,
  },
  test: {
    environment: "jsdom",
    globals: true,
    testTimeout: 15000,
    setupFiles: [path.join(srcDir, "setupTests.ts")],
  },
}));
