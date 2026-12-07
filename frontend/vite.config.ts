import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const backend = process.env.BACKEND_URL ?? 'http://127.0.0.1:8780'
const apiPaths = ['/status', '/unload', '/logs', '/v1', '/health']

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
  server: { proxy: Object.fromEntries(apiPaths.map((p) => [p, backend])) },   // dev: same origin as the API, no CORS
})
