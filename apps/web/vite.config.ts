import react from '@vitejs/plugin-react';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import { readProxyEnv, readWebEnv } from './src/shared/config/parse-env';

export default defineConfig(({ mode }) => {
  const appDirectory = dirname(fileURLToPath(import.meta.url));
  const values = loadEnv(mode, appDirectory, ['API_PROXY_TARGET', 'VITE_API_BASE_URL']);
  const { apiBaseUrl } = readWebEnv(values);
  const { apiProxyTarget } = readProxyEnv(values);
  const proxyPrefix = apiBaseUrl.startsWith('/') ? apiBaseUrl : '/api';
  const escapedPrefix = proxyPrefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const proxy = {
    [`^${escapedPrefix}(?:/|$)`]: {
      target: apiProxyTarget,
      rewrite: (path: string) => path.slice(proxyPrefix.length) || '/',
    },
  };
  return {
    plugins: [react()],
    server: { port: 5173, strictPort: true, proxy },
    preview: { port: 4173, strictPort: true, proxy },
  };
});
