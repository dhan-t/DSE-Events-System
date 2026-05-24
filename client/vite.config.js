import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { readFileSync } from "fs";
import { execSync } from "child_process"; // 🚨 NEW: Import Node's command runner

// 1. Read the Master Version
const serverPackage = JSON.parse(
  readFileSync(new URL("../server/package.json", import.meta.url)),
);

// 2. 🚨 NEW: Automate the Git Hash
let commitHash = "unknown";
try {
  // Runs the git command and cleans up the output
  commitHash = execSync("git rev-parse --short HEAD").toString().trim();
} catch (error) {
  console.warn("Could not retrieve Git hash. Are you in a Git repository?");
}

export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  define: {
    "import.meta.env.VITE_APP_VERSION": JSON.stringify(serverPackage.version),
    // 3. 🚨 NEW: Inject the hash into React
    "import.meta.env.VITE_GIT_HASH": JSON.stringify(commitHash),
  },
  server: {
    host: "0.0.0.0",
    port: 5173,
  },
});
