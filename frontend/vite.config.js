import fs from 'fs';
import { resolve } from 'path';
import { defineConfig } from 'vite';
import { generate } from './site/generate.js';

const rootDir = import.meta.dirname;

// Writes every public page from site/ and returns them as build entries.
const pages = generate();

export default defineConfig({
  plugins: [
    {
      // Serve /qr (no trailing slash) like production does.
      name: 'qr-clean-url',
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          if (req.url === '/qr' || req.url?.startsWith('/qr?')) req.url = '/qr/index.html' + req.url.slice(3);
          next();
        });
      },
      configurePreviewServer(server) {
        server.middlewares.use((req, _res, next) => {
          if (req.url === '/qr' || req.url?.startsWith('/qr?')) req.url = '/qr/index.html' + req.url.slice(3);
          next();
        });
      }
    },
    {
      name: 'copy-admin-entry',
      closeBundle() {
        const distAdminIndex = resolve(rootDir, 'dist/admin/index.html');
        if (fs.existsSync(distAdminIndex)) {
          fs.copyFileSync(distAdminIndex, resolve(rootDir, 'dist/admin.html'));
        }
      }
    }
  ],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: process.env.VITE_API_PROXY_TARGET || 'http://127.0.0.1:8000',
        changeOrigin: true
      }
    }
  },
  preview: {
    port: process.env.PORT ? parseInt(process.env.PORT, 10) : 3000,
    host: '0.0.0.0',
    allowedHosts: true
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    minify: true,
    // The admin console uses top-level await.
    target: 'es2022',
    rollupOptions: {
      input: { ...pages, admin: resolve(rootDir, 'admin/index.html'), qr: resolve(rootDir, 'qr/index.html') }
    }
  }
});
