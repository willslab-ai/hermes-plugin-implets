import { defineConfig } from 'vitest/config'
import { fileURLToPath } from 'node:url'
export default defineConfig({
  resolve: { alias: { '@hermes/plugin-sdk': fileURLToPath(new URL('./tests/sdk.ts', import.meta.url)) } },
  test: { environment: 'jsdom' }
})
