import { defineConfig } from 'vitest/config'
import { fileURLToPath } from 'node:url'
import { contentPlugin } from './tooling/content/plugin.ts'

export default defineConfig({
  plugins: [contentPlugin(fileURLToPath(new URL('./posts', import.meta.url)))],
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
    testTimeout: 30000,
  },
})
