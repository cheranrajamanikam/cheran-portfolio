import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 900,
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (/[\\/]node_modules[\\/]three[\\/]/.test(id)) return 'vendor-three'
          if (
            /[\\/]node_modules[\\/]@react-three[\\/]/.test(id) ||
            /[\\/]node_modules[\\/]postprocessing[\\/]/.test(id) ||
            /[\\/]node_modules[\\/]n8ao[\\/]/.test(id)
          ) {
            return 'vendor-r3f'
          }
          if (
            /[\\/]node_modules[\\/]gsap[\\/]/.test(id) ||
            /[\\/]node_modules[\\/]framer-motion[\\/]/.test(id) ||
            /[\\/]node_modules[\\/]lenis[\\/]/.test(id)
          ) {
            return 'vendor-motion'
          }
        },
      },
    },
  },
})
