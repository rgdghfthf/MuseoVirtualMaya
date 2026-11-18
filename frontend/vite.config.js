
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Configuración del Museo Virtual Maya
export default defineConfig({
  plugins: [react()],

  server: {
    host: '0.0.0.0',

    allowedHosts: [
      'russia-walnut-partially-robinson.trycloudflare.com'
    ],

    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8080',
        changeOrigin: true
      }
    }
  }
})
