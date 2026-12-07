import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

const backend = process.env.BACKEND_URL ?? 'http://127.0.0.1:8780'
const apiPaths = ['/status', '/unload', '/logs', '/v1', '/health']

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['src/setup-tests.ts'],
    coverage: { provider: 'v8', include: ['src/**'], exclude: ['src/components/ui/**', 'src/**/*.test.*', 'src/main.tsx', 'src/setup-tests.ts', 'src/test-utils.tsx'], reporter: ['text', 'json-summary', 'cobertura'] },
  },
  server: { proxy: Object.fromEntries(apiPaths.map((p) => [p, backend])) },   // dev: same origin as the API, no CORS
})
