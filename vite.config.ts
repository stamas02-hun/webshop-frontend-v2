import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { readFileSync } from 'node:fs'

const keystorePath = process.env.SERVER_SSL_KEYSTORE_PATH
  ?? new URL('./keystore.p12', import.meta.url)

// https://vite.dev/config/
export default defineConfig({
  plugins: [
      react(),
      tailwindcss()
  ],
  server: {
    host: '0.0.0.0',
    https: {
      pfx: readFileSync(keystorePath),
      passphrase: process.env.SERVER_SSL_KEYSTORE_PW ?? '123456',
    },
  },
})
