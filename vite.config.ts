import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';

/**
 * ScrollTrigger keeps a requestAnimationFrame loop running for the life of the
 * page (`_rafBugFix`, a workaround for inconsistent repaints in Firefox). That
 * empty loop makes Chrome and Safari run a full rendering frame 60 times a
 * second even when nothing moves: style, animations, layer updates for the
 * whole page. On a mid-range phone that alone kept the main thread busy at
 * rest. The loop is kept for Firefox only. Fails the build if a GSAP update
 * changes the code, so the patch never silently stops applying.
 */
const scrollTriggerIdleLoop = (): Plugin => ({
  name: 'topq:scrolltrigger-idle-loop',
  enforce: 'pre',
  transform(code, id) {
    if (!/[\\/]node_modules[\\/]gsap[\\/]ScrollTrigger\.js$/.test(id)) return null;
    const call = '        _rafBugFix();\n';
    if (code.split(call).length !== 2) {
      this.error('topq:scrolltrigger-idle-loop: ScrollTrigger changed; review the _rafBugFix patch in vite.config.ts');
    }
    return code.replace(call, "        /firefox/i.test(navigator.userAgent) && _rafBugFix();\n");
  },
});
import {clientLogs} from './scripts/clientLogs.ts';
import {blogDevData} from './scripts/blogDevData.ts';

export default defineConfig(() => {
  return {
    plugins: [scrollTriggerIdleLoop(), react(), tailwindcss(), clientLogs(), blogDevData()],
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
