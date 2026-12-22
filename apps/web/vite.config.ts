/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

const webSrc = fileURLToPath(new URL('./src', import.meta.url))
const sharedSrc = fileURLToPath(new URL('../../packages/shared/src', import.meta.url))

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: [
      { find: '@/domain', replacement: sharedSrc },
      { find: '@', replacement: webSrc },
    ],
  },
  server: {
    host: true,
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})
