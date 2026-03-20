import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// @vitejs/plugin-basic-ssl はローカル開発時のHTTPS用
// Vercel本番環境では不要（Vercelが自動でHTTPSを提供する）
export default defineConfig(async ({ mode }) => {
  const plugins = [react()]
  if (mode === 'development') {
    const { default: basicSsl } = await import('@vitejs/plugin-basic-ssl')
    plugins.push(basicSsl() as never)
  }
  return {
    plugins,
    server: {
      host: '0.0.0.0',
      port: 5173,
    },
    preview: {
      host: '0.0.0.0',
      port: 4173,
    },
  }
})
