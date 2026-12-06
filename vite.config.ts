import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { securityHeadersPlugin } from './build/security-headers';

// Environment variables are read from this repo's own `.env` (see `.env.example`).
// Only VITE_-prefixed vars are exposed to the client bundle.
export default defineConfig({
  // securityHeadersPlugin: dist/_headers (CSP etc.) at build time; `vite preview` serves them too.
  plugins: [react(), securityHeadersPlugin()],
  server: {
    watch: {
      // Generated output is never imported by the app, so the dev server (and `test:watch`)
      // shouldn't watch it. On Windows, a watched folder that is deleted and recreated —
      // `coverage/` on every coverage run, `test-results/` on every Playwright run — can leave
      // the watcher spinning on endless "rename" events (~9 % CPU while otherwise idle).
      ignored: [
        '**/coverage/**',
        '**/dist/**',
        '**/dist-e2e/**',
        '**/test-results/**',
        '**/playwright-report/**',
        '**/blob-report/**',
      ],
    },
  },
});
