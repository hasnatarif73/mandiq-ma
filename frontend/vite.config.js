import react from '@vitejs/plugin-react'
// import { defineConfig } from 'vitest/config'
import { configDefaults, defineConfig } from 'vitest/config'
import tailwindcss from 'tailwindcss'
import autoprefixer from 'autoprefixer'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  css: {
    postcss: {
      plugins: [tailwindcss(), autoprefixer()],
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    // Allow the temporary ngrok hostname
    allowedHosts: [
      'voyage-climate-vitality.ngrok-free.dev',
    ],

    // In development, the browser talks only to Vite. Requests for the API
    // and uploaded images are forwarded to Django, so CORS is not involved.
    proxy: {
      '/api': 'http://127.0.0.1:8000',
      '/media': 'http://127.0.0.1:8000',
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
    exclude: [...configDefaults.exclude, 'e2e/**'],
  },
})
