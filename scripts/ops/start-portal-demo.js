const { spawn } = require("child_process");
const path = require("path");

const viteBin = path.resolve(__dirname, "../../node_modules/vite/bin/vite.js");
const child = spawn(process.execPath, [viteBin, "--config", "config/vite.config.mts"], {
  cwd: path.resolve(__dirname, "../.."),
  stdio: "inherit",
  env: { ...process.env, NODE_ENV: "development", REACT_APP_PORTAL_DEMO: "true", REACT_APP_PORTAL_LIVE: "false", HOST: "127.0.0.1", PORT: process.env.PORT || "3001", BROWSER: "none" },
});
child.on("exit", code => process.exit(code || 0));
child.on("error", error => { console.error(error); process.exit(1); });
