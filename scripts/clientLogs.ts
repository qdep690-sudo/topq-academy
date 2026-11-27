/**
 * Dev-only Vite plugin: mirrors the browser console (log/info/warn/error),
 * uncaught errors and unhandled promise rejections into the terminal running
 * `npm run dev`. Does nothing in `vite build` / production.
 *
 * Uses a plain POST endpoint rather than the HMR socket so it keeps working
 * when DISABLE_HMR=true.
 */
import type {Plugin} from 'vite';

const ENDPOINT = '/__client-log';

const COLORS: Record<string, string> = {
  error: '\x1b[31m', // red
  warn: '\x1b[33m', // yellow
  info: '\x1b[36m', // cyan
  log: '\x1b[37m', // white
};
const DIM = '\x1b[2m';
const RESET = '\x1b[0m';

// Runs in the browser. Kept self-contained (no imports) because it is inlined.
const clientScript = `
(() => {
  if (window.__clientLogsInstalled) return;
  window.__clientLogsInstalled = true;
  const ENDPOINT = ${JSON.stringify(ENDPOINT)};
  const MAX = 4000;

  const fmt = (v) => {
    if (v instanceof Error) return v.stack || (v.name + ': ' + v.message);
    if (typeof v === 'string') return v;
    if (v === undefined) return 'undefined';
    if (typeof v === 'function') return '[Function ' + (v.name || 'anonymous') + ']';
    if (typeof Element !== 'undefined' && v instanceof Element) return '<' + v.tagName.toLowerCase() + '>';
    try {
      const seen = new WeakSet();
      return JSON.stringify(v, (k, x) => {
        if (x instanceof Error) return { name: x.name, message: x.message, stack: x.stack };
        if (typeof x === 'object' && x !== null) {
          if (seen.has(x)) return '[Circular]';
          seen.add(x);
        }
        return x;
      }, 2);
    } catch { return String(v); }
  };

  // Known third-party noise we can't act on (e.g. @react-three/fiber still
  // constructs THREE.Clock internally). Still shown in the browser console.
  const IGNORE = [
    /THREE\\.Clock: This module has been deprecated/,
    /Download the React DevTools/,
  ];

  let sending = false;
  const send = (level, args) => {
    if (sending) return; // never recurse if sending itself logs
    sending = true;
    try {
      let message = args.map(fmt).join(' ');
      if (IGNORE.some((re) => re.test(message))) return;
      if (message.length > MAX) message = message.slice(0, MAX) + ' …[truncated]';
      fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ level, message, url: location.pathname }),
        keepalive: true,
      }).catch(() => {});
    } catch {} finally { sending = false; }
  };

  for (const level of ['log', 'info', 'warn', 'error']) {
    const original = console[level].bind(console);
    console[level] = (...args) => { original(...args); send(level, args); };
  }

  window.addEventListener('error', (e) => {
    if (e.error || e.message) {
      send('error', ['Uncaught', e.error || e.message, e.filename ? '(' + e.filename + ':' + e.lineno + ')' : '']);
    } else if (e.target && e.target !== window) {
      const t = e.target;
      send('error', ['Failed to load resource:', t.src || t.href || t.tagName]);
    }
  }, true);

  window.addEventListener('unhandledrejection', (e) => {
    send('error', ['Unhandled promise rejection:', e.reason]);
  });
})();
`;

export function clientLogs(): Plugin {
  return {
    name: 'topq-client-logs',
    apply: 'serve',

    configureServer(server) {
      server.middlewares.use(ENDPOINT, (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end();
          return;
        }
        let body = '';
        req.on('data', (chunk) => {
          body += chunk;
          if (body.length > 100_000) req.destroy();
        });
        req.on('end', () => {
          try {
            const {level, message, url} = JSON.parse(body) as {
              level: string;
              message: string;
              url: string;
            };
            const color = COLORS[level] ?? COLORS.log;
            const time = new Date().toLocaleTimeString();
            const tag = `[browser ${level}]`.padEnd(16);
            const line = `${DIM}${time}${RESET} ${color}${tag}${RESET} ${DIM}${url}${RESET} ${message}`;
            if (level === 'error') console.error(line);
            else console.log(line);
          } catch {
            // ignore malformed payloads
          }
          res.statusCode = 204;
          res.end();
        });
      });
    },

    transformIndexHtml() {
      return [{tag: 'script', children: clientScript, injectTo: 'head-prepend'}];
    },
  };
}
