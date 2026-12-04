import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';
import {clientLogs} from './scripts/clientLogs.ts';
import {blogDevData} from './scripts/blogDevData.ts';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), clientLogs(), blogDevData()],
    resolve: {
      alias: {
        '@': path.resolve('.'),
      },
    },
    build: {
      rolldownOptions: {
        output: {
          // Stable vendor chunks: they change only when a dependency is upgraded, so
          // returning visitors keep them cached across site deploys.
          codeSplitting: {
            groups: [
              { name: 'react-vendor', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/, priority: 20 },
              { name: 'gsap', test: /node_modules[\\/]gsap[\\/]/, priority: 15 },
            ],
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
