import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'
import { contentPlugin } from './tooling/content/plugin.ts'

const postsDir = fileURLToPath(new URL('./posts', import.meta.url))

export default defineConfig({
  base: '/',
  plugins: [react(), tailwindcss(), contentPlugin(postsDir)],
  build: {
    assetsDir: '_app',
    manifest: true,
    target: 'es2022',
  },
})
