import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  // This defines 'global' as 'window' during the build process
  // It fixes the "global is not defined" error from socket.io-client
  define: {
    global: 'window',
  },
  server: {
    host: '0.0.0.0', // Ensures the slave laptop can see the dev server
    port: 5173,      // Keeps the port consistent
    strictPort: true,
  }
})