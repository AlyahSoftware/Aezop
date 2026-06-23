import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Rewrite cookies for localhost development only
const rewriteCookies = (proxyRes) => {
  const cookies = proxyRes.headers['set-cookie'];

  if (!cookies) return;

  proxyRes.headers['set-cookie'] = cookies.map((cookie) =>
    cookie
      .replace(/;\s*Domain=[^;]*/gi, '')
      .replace(/;\s*Secure/gi, '')
      .replace(/;\s*SameSite=[^;]*/gi, '')
  );
};

const proxyTarget = () => ({
  target: 'https://aezope.com',
  changeOrigin: true,
  secure: false,

  configure: (proxy) => {
    proxy.on('proxyRes', rewriteCookies);
  },
});

export default defineConfig({
  plugins: [react()],

  build: {
    sourcemap: false, // prevent source inspection
    minify: 'esbuild',
  },

  server: {
    host: '0.0.0.0',
    port: 5173,

    proxy: {
      '/api': proxyTarget(),
      '/sanctum': proxyTarget(),
      '/storage': proxyTarget(),
      '/broadcasting': proxyTarget(),
    },
  },

  esbuild: {
    drop: ['console', 'debugger'], // remove console logs in production
  },
});