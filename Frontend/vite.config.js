import { cwd } from 'node:process'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolveApiTarget } from './api-target.mjs'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, cwd(), 'VITE_')
  const upstream = resolveApiTarget(env.VITE_API_BASE_URL || 'http://localhost:3000/api')
  const proxy = {
    '^/api(?:/|\\?|$)': {
      target: upstream.origin,
      changeOrigin: true,
      rewrite: (path) => upstream.path + path.slice('/api'.length),
    },
  }

  return {
    plugins: [react(), tailwindcss()],
    server: { proxy },
    preview: { proxy },
  }
})
