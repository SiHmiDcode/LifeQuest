import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      workbox: {
        clientsClaim: true,
        globPatterns: ['**/*.{html,js,css,png,mp3,woff2,webmanifest}'],
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
      },
      manifest: {
        name: 'LifeQuest',
        short_name: 'LifeQuest',
        description: 'Your daily routine as a pixel fantasy adventure.',
        theme_color: '#101122',
        background_color: '#101122',
        display: 'standalone',
        start_url: '/',
        icons: [192, 512].map(size => ({
          src: '/icons/icon-' + size + '.png',
          sizes: size + 'x' + size,
          type: 'image/png',
          purpose: 'any maskable',
        })),
      },
    }),
  ],
})
