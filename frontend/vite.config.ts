import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { viteSingleFile } from 'vite-plugin-singlefile';

// PWA : un seul code pour le web et le mobile, installable, avec notifications.
// Mode « fichier » (npm run build:fichier) : un seul fichier HTML à ouvrir
// par double-clic, sans serveur, pour montrer la maquette.
export default defineConfig(({ mode }) => ({
  base: mode === 'fichier' ? './' : '/',
  build: mode === 'fichier' ? { outDir: 'dist-fichier' } : undefined,
  plugins: mode === 'fichier' ? [react(), viteSingleFile()] : [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'AILES — Association éducative',
        short_name: 'AILES',
        description: 'Adhésion, cours, groupes de travail, votes et agenda de l’association AILES.',
        lang: 'fr',
        start_url: '/',
        display: 'standalone',
        background_color: '#F9F9F7',
        theme_color: '#022C1E',
        icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }],
      },
      workbox: { maximumFileSizeToCacheInBytes: 6 * 1024 * 1024 },
    }),
  ],
  // Développement : /api est relayé vers le backend Spring Boot.
  // Tunnels https pour tester le retour de paiement HelloAsso : Cloudflare (adresse changeante) ou ngrok (adresse fixe).
  server: { proxy: { '/api': 'http://localhost:8080' }, allowedHosts: ['.trycloudflare.com', '.ngrok-free.app', '.ngrok-free.dev'] },
  preview: { proxy: { '/api': 'http://localhost:8080' } },
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
}));
