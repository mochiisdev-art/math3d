import { defineConfig } from 'vite'

export default defineConfig({
  // Configure base path if deploying to a subdirectory, otherwise '/' is fine
  base: '/',
  build: {
    outDir: 'dist'
  }
})
