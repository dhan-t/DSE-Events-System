import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { readFileSync } from "fs";

// 🚨 BULLETPROOF JSON READER 🚨
// This safely reads the server's package.json without triggering Node ESM import errors
const serverPackage = JSON.parse(
  readFileSync(new URL("../server/package.json", import.meta.url)),
);

export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  define: {
    // Inject the version into the React app as a global variable
    "import.meta.env.VITE_APP_VERSION": JSON.stringify(serverPackage.version),
  },
  server: {
    host: "0.0.0.0",
    port: 5173,
  },
});
