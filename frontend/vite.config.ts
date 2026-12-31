import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Sends API calls to the local Azure Functions, so the app uses the same "/api" path everywhere.
    proxy: { '/api': 'http://127.0.0.1:7071' },
  },
})
