/// <reference types="vitest" />
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [
    vue(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/favicon.svg', 'icons/logo.svg'],
      manifest: {
        name: 'FinFlow',
        short_name: 'FinFlow',
        description: 'Tu presupuesto mensual bajo control',
        theme_color: '#6C5CE7',
        background_color: '#0D1117',
        display: 'standalone',
        orientation: 'portrait',
        icons: [
          { src: 'icons/logo.svg', sizes: 'any', type: 'image/svg+xml' },
          { src: 'icons/logo.svg', sizes: '192x192', type: 'image/svg+xml' },
          { src: 'icons/logo.svg', sizes: '512x512', type: 'image/svg+xml', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'happy-dom',
    globals: true,
  },
})
