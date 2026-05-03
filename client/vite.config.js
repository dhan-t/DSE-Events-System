import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import basicSsl from "@vitejs/plugin-basic-ssl";

export default defineConfig({
  base: "./", // 👈 ADD THIS LINE! This tells it to use relative paths.
  plugins: [
    react(),
    tailwindcss(),
    basicSsl(), // This creates the "fake" certificate
  ],
  server: {
    host: "0.0.0.0", // ❗ CRITICAL: Allows other PCs to find this one
    https: true, // ❗ CRITICAL: Forces the browser into Secure Mode
    port: 5173, // Ensure this matches what you use in the browser
  },
});
