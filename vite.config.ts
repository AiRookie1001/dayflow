import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
      '@components': resolve(__dirname, './src/components'),
      '@screens':    resolve(__dirname, './src/screens'),
      '@store':      resolve(__dirname, './src/store'),
      '@utils':      resolve(__dirname, './src/utils'),
      '@types':      resolve(__dirname, './src/types'),
      '@styles':     resolve(__dirname, './src/styles'),
      '@hooks':       resolve(__dirname, './src/hooks'),
    },
  },
  server: {
    port: 3000,
    open: true,
    host: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
})
