import fs from 'node:fs'
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// HTTPS on APP_HOST when `mise run cert` has made keys/, plain localhost otherwise.
const host = process.env.APP_HOST
const key = host && path.resolve(__dirname, `../keys/${host}-key.pem`)
const cert = host && path.resolve(__dirname, `../keys/${host}.pem`)
const https = key && cert && fs.existsSync(key) && fs.existsSync(cert)

export default defineConfig({
  // GitHub Pages project URL needs /<repo>/; a custom domain needs /. Set by .github/workflows/pages.yml.
  base: process.env.BASE_PATH ? `${process.env.BASE_PATH}/` : '/',
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
  server: https
    ? {
        host: '0.0.0.0', // macOS lets non-root bind :443 only on the wildcard; also reachable on LAN
        port: Number(process.env.PORT ?? 443),
        strictPort: true,
        allowedHosts: [host],
        https: { key: fs.readFileSync(key), cert: fs.readFileSync(cert) },
      }
    : undefined,
})
