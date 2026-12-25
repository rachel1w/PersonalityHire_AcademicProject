import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Reachable only from this computer.
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    // Send every /api request to the backend, so the browser sees one address.
    proxy: {
      '/api': 'http://127.0.0.1:8000',
    },
  },
})
