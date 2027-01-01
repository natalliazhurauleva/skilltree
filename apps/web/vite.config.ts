import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

const envDir = '../..';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, envDir, ['API_', 'WEB_']);

  return {
    envDir,
    plugins: [react(), tailwindcss()],
    server: {
      port: Number(env.WEB_PORT ?? 5180),
      strictPort: true,
      // One origin in development, so cookies work without CORS.
      proxy: { '/api': `http://localhost:${env.API_PORT ?? '3000'}` },
    },
    test: {
      environment: 'jsdom',
      setupFiles: './src/test/setup.ts',
    },
  };
});
