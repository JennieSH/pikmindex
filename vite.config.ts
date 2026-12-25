import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'path'

export default defineConfig(({ command, isPreview }) => ({
  // GitHub Pages serves the site from /pikmindex/; the dev server stays at /.
  base: command === 'build' || isPreview ? '/pikmindex/' : '/',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
}))
