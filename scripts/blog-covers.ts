/**
 * TopQ Academy - generate blog cover images (featured image + Open Graph).
 *
 *   node --experimental-strip-types scripts/blog-covers.ts            # all posts
 *   node --experimental-strip-types scripts/blog-covers.ts <slug> ... # some posts
 *
 * For each content/blog/<slug>.md it renders a 1200x630 brand cover (black,
 * orange, white; category label, title, logo and a topic motif generated
 * from the slug) and saves public/blog/covers/<slug>.jpg (1200 wide, used
 * for Open Graph) and <slug>-640.jpg (cards). Uses the installed Chrome or
 * Edge in headless mode through the DevTools protocol; nothing is added to
 * the site's dependencies. Covers are committed like any other image, and a
 * post can use an uploaded image instead (admin -> featured image).
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { readLocalCategories, readLocalPosts } from './blog-source.ts';

const OUT = path.resolve('public/blog/covers');
const ROOT_URL = 'file:///' + path.resolve('.').replace(/\\/g, '/');
const W = 1200;
const H = 630;

/* ----------------------------------------------------------- randomness */
const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};
const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const ORANGE = '#FF5A00';

/* --------------------------------------------------------------- motifs */
// Each draws inside a 620 x 630 box (the right part of the cover).

function neural(r: () => number): string {
  const layers = [3 + Math.floor(r() * 2), 5 + Math.floor(r() * 2), 6, 4 + Math.floor(r() * 2), 2 + Math.floor(r() * 2)];
  const xs = layers.map((_, i) => 90 + i * 115);
  const pts = layers.map((n, i) => Array.from({ length: n }, (_, j) => [xs[i], 315 + (j - (n - 1) / 2) * 78] as const));
  let s = '';
  for (let i = 0; i < pts.length - 1; i++)
    for (const a of pts[i]) for (const b of pts[i + 1]) s += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#fff" stroke-opacity="0.09" stroke-width="1.2"/>`;
  // one highlighted path through the network
  let prev = pts[0][Math.floor(r() * pts[0].length)];
  for (let i = 1; i < pts.length; i++) {
    const next = pts[i][Math.floor(r() * pts[i].length)];
    s += `<line x1="${prev[0]}" y1="${prev[1]}" x2="${next[0]}" y2="${next[1]}" stroke="${ORANGE}" stroke-width="3" stroke-linecap="round"/>`;
    prev = next;
  }
  for (const layer of pts)
    for (const [x, y] of layer) {
      const hot = r() < 0.22;
      s += `<circle cx="${x}" cy="${y}" r="${hot ? 13 : 11}" fill="${hot ? ORANGE : '#0a0a0a'}" stroke="${hot ? ORANGE : '#fff'}" stroke-opacity="${hot ? 1 : 0.55}" stroke-width="2"/>`;
    }
  return s;
}

function agents(r: () => number): string {
  const cx = 330;
  const cy = 315;
  const n = 5 + Math.floor(r() * 2);
  const R = 205;
  const rot = r() * Math.PI;
  let s = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#fff" stroke-opacity="0.14" stroke-width="1.5" stroke-dasharray="4 10"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="120" fill="none" stroke="${ORANGE}" stroke-opacity="0.35" stroke-width="1.5"/>`;
  const sats = Array.from({ length: n }, (_, i) => {
    const a = rot + (i / n) * Math.PI * 2;
    return [cx + Math.cos(a) * R, cy + Math.sin(a) * R] as const;
  });
  for (const [x, y] of sats) s += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#fff" stroke-opacity="0.16" stroke-width="1.5"/>`;
  // plan -> act -> observe loop arrow
  s += `<path d="M ${cx - 120} ${cy} A 120 120 0 1 1 ${cx} ${cy + 120}" fill="none" stroke="${ORANGE}" stroke-width="4" stroke-linecap="round"/>`;
  s += `<path d="M ${cx - 12} ${cy + 108} L ${cx + 4} ${cy + 120} L ${cx - 12} ${cy + 132}" fill="none" stroke="${ORANGE}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
  sats.forEach(([x, y], i) => {
    const hot = i === Math.floor(r() * n);
    s += `<rect x="${x - 26}" y="${y - 26}" width="52" height="52" rx="14" fill="#0a0a0a" stroke="${hot ? ORANGE : '#fff'}" stroke-opacity="${hot ? 1 : 0.5}" stroke-width="2"/>`;
    s += `<circle cx="${x}" cy="${y}" r="6" fill="${hot ? ORANGE : '#fff'}" fill-opacity="${hot ? 1 : 0.6}"/>`;
  });
  // the agent
  const hex = Array.from({ length: 6 }, (_, i) => {
    const a = Math.PI / 6 + (i / 6) * Math.PI * 2;
    return `${(cx + Math.cos(a) * 58).toFixed(1)},${(cy + Math.sin(a) * 58).toFixed(1)}`;
  }).join(' ');
  s += `<polygon points="${hex}" fill="${ORANGE}"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="18" fill="#000"/>`;
  return s;
}

function careers(r: () => number): string {
  // a mountain trail climbing to a flag (the site's "ascent" motif)
  const steps = 6;
  const pts: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const x = 50 + (i / steps) * 500;
    const y = 560 - (i / steps) * 400 - (r() - 0.5) * 50;
    pts.push([x, Math.min(580, Math.max(130, y))]);
  }
  const ridge = `M 0 630 L ${pts.map((p) => `${p[0] - 10} ${p[1] + 60}`).join(' L ')} L 620 ${pts[steps][1] + 120} L 620 630 Z`;
  let s = `<path d="${ridge}" fill="#fff" fill-opacity="0.04" stroke="#fff" stroke-opacity="0.12" stroke-width="1.5"/>`;
  s += `<polyline points="${pts.map((p) => p.join(',')).join(' ')}" fill="none" stroke="#fff" stroke-opacity="0.35" stroke-width="2.5" stroke-dasharray="2 10" stroke-linecap="round"/>`;
  const done = 2 + Math.floor(r() * 3);
  s += `<polyline points="${pts.slice(0, done + 1).map((p) => p.join(',')).join(' ')}" fill="none" stroke="${ORANGE}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
  pts.forEach(([x, y], i) => {
    const reached = i <= done;
    s += `<circle cx="${x}" cy="${y}" r="${i === done ? 14 : 9}" fill="${reached ? ORANGE : '#0a0a0a'}" stroke="${reached ? ORANGE : '#fff'}" stroke-opacity="${reached ? 1 : 0.5}" stroke-width="2"/>`;
  });
  const [fx, fy] = pts[steps];
  s += `<line x1="${fx}" y1="${fy}" x2="${fx}" y2="${fy - 70}" stroke="#fff" stroke-width="3"/>`;
  s += `<path d="M ${fx} ${fy - 70} L ${fx + 46} ${fy - 56} L ${fx} ${fy - 42} Z" fill="${ORANGE}"/>`;
  return s;
}

function data(r: () => number): string {
  const L = 60;
  const R = 580;
  const T = 110;
  const B = 540;
  const px = (x: number) => L + x * (R - L);
  const py = (y: number) => B - y * (B - T);
  const slope = 0.5 + r() * 0.3;
  const icpt = 0.12 + r() * 0.1;
  const fn = (x: number) => icpt + slope * x;
  let s = '';
  for (const g of [0.25, 0.5, 0.75]) s += `<line x1="${L}" x2="${R}" y1="${py(g)}" y2="${py(g)}" stroke="#fff" stroke-opacity="0.07"/>`;
  for (const g of [0.2, 0.4, 0.6, 0.8]) s += `<line y1="${T}" y2="${B}" x1="${px(g)}" x2="${px(g)}" stroke="#fff" stroke-opacity="0.07"/>`;
  s += `<path d="M ${L} ${T - 10} V ${B} H ${R + 10}" fill="none" stroke="#fff" stroke-opacity="0.35" stroke-width="2"/>`;
  s += `<path d="M ${px(0)} ${py(fn(0) + 0.12)} L ${px(1)} ${py(fn(1) + 0.08)} L ${px(1)} ${py(fn(1) - 0.08)} L ${px(0)} ${py(fn(0) - 0.12)} Z" fill="${ORANGE}" fill-opacity="0.13"/>`;
  for (let i = 0; i < 26; i++) {
    const x = 0.03 + 0.94 * ((i + 0.2 + r() * 0.6) / 26);
    const y = Math.min(0.97, Math.max(0.03, fn(x) + (r() + r() + r() - 1.5) / 1.5 * 0.09));
    s += `<line x1="${px(x)}" x2="${px(x)}" y1="${py(y)}" y2="${py(fn(x))}" stroke="${ORANGE}" stroke-opacity="0.35"/>`;
    s += `<circle cx="${px(x)}" cy="${py(y)}" r="7" fill="#0a0a0a" stroke="#fff" stroke-opacity="0.8" stroke-width="2"/>`;
  }
  s += `<line x1="${px(0)}" y1="${py(fn(0))}" x2="${px(1)}" y2="${py(fn(1))}" stroke="${ORANGE}" stroke-width="5" stroke-linecap="round"/>`;
  return s;
}

function courses(r: () => number): string {
  // curriculum blocks with a learning path through them
  const cols = 4;
  const rows = 5;
  const size = 92;
  const gap = 26;
  const x0 = 90;
  const y0 = 315 - (rows * size + (rows - 1) * gap) / 2;
  const progress = 6 + Math.floor(r() * 8);
  let s = '';
  const centers: [number, number][] = [];
  for (let row = 0; row < rows; row++)
    for (let c = 0; c < cols; c++) {
      const col = row % 2 ? cols - 1 - c : c; // snake order
      centers.push([x0 + col * (size + gap) + size / 2, y0 + row * (size + gap) + size / 2]);
    }
  s += `<polyline points="${centers.map((p) => p.join(',')).join(' ')}" fill="none" stroke="#fff" stroke-opacity="0.18" stroke-width="2" stroke-dasharray="3 9"/>`;
  s += `<polyline points="${centers.slice(0, progress + 1).map((p) => p.join(',')).join(' ')}" fill="none" stroke="${ORANGE}" stroke-width="4" stroke-linejoin="round"/>`;
  centers.forEach(([x, y], i) => {
    const done = i < progress;
    const now = i === progress;
    s += `<rect x="${x - size / 2}" y="${y - size / 2}" width="${size}" height="${size}" rx="20" fill="${done ? ORANGE : '#0a0a0a'}" fill-opacity="${done ? 0.9 : 1}" stroke="${now ? ORANGE : '#fff'}" stroke-opacity="${now ? 1 : done ? 0 : 0.22}" stroke-width="${now ? 4 : 1.5}"/>`;
    if (done) s += `<path d="M ${x - 14} ${y} l 9 10 l 19 -21" fill="none" stroke="#000" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  });
  return s;
}

const MOTIFS: Record<string, (r: () => number) => string> = {
  'generative-ai': neural,
  'agentic-ai': agents,
  'ai-careers': careers,
  'data-science': data,
  'ai-courses': courses,
};

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function coverHtml(slug: string, title: string, category: string, categoryLabel: string): string {
  const r = rng(hash(slug));
  const motif = (MOTIFS[category] ?? data)(r);
  const glowX = 70 + r() * 20;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Inter;font-weight:400 900;src:url(${ROOT_URL}/public/fonts/inter-normal-latin.woff2) format('woff2')}
@font-face{font-family:'JetBrains Mono';font-weight:400 600;src:url(${ROOT_URL}/public/fonts/jetbrains-mono-normal-latin.woff2) format('woff2')}
*{margin:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:#000}
.c{position:relative;width:${W}px;height:${H}px;background:
  radial-gradient(60% 75% at ${glowX}% 30%, rgba(255,90,0,.30), transparent 62%),
  radial-gradient(40% 50% at 0% 100%, rgba(255,90,0,.10), transparent 70%), #000;
  font-family:Inter,sans-serif;color:#fff}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.045) 1px,transparent 1px);background-size:48px 48px;-webkit-mask-image:radial-gradient(80% 90% at 75% 40%,#000,transparent)}
svg.m{position:absolute;right:-10px;top:0;width:620px;height:630px}
.fade{position:absolute;inset:0;background:linear-gradient(90deg,#000 0%,#000 44%,rgba(0,0,0,.55) 60%,rgba(0,0,0,0) 78%)}
.txt{position:absolute;left:68px;top:64px;bottom:64px;width:690px;display:flex;flex-direction:column}
.cat{display:inline-flex;align-items:center;gap:12px;font-family:'JetBrains Mono',monospace;font-size:20px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:${ORANGE}}
.cat i{width:12px;height:12px;background:${ORANGE};border-radius:3px}
h1{flex:none;margin-top:28px;font-size:64px;font-weight:800;line-height:1.06;letter-spacing:-.025em}
.bar{width:88px;height:6px;border-radius:6px;background:${ORANGE};margin-top:auto}
.foot{margin-top:26px;display:flex;align-items:center;gap:22px}
.foot img{height:46px}
.foot span{font-size:19px;color:rgba(255,255,255,.62);font-weight:500}
</style></head><body><div class="c"><div class="grid"></div>
<svg class="m" viewBox="0 0 620 630" xmlns="http://www.w3.org/2000/svg">${motif}</svg>
<div class="fade"></div>
<div class="txt"><div class="cat"><i></i>${esc(categoryLabel)}</div><h1 id="t">${esc(title)}</h1>
<div class="bar"></div><div class="foot"><img src="${ROOT_URL}/public/logo-full-light.svg" alt=""><span>topqacademy.com · Learn. Build. Innovate.</span></div></div>
</div><script>
window.fit=async()=>{await document.fonts.ready;const t=document.getElementById('t');let s=64;const lines=()=>Math.round(t.getBoundingClientRect().height/(s*1.06));while(lines()>4&&s>40){s-=2;t.style.fontSize=s+'px'}return s};
</script></body></html>`;
}

/* ------------------------------------------------------------ chrome */

function findBrowser(): string {
  const candidates = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/google-chrome',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter(Boolean) as string[];
  const found = candidates.find((c) => fs.existsSync(c));
  if (!found) throw new Error('No Chrome/Edge found: set CHROME_PATH');
  return found;
}

class Cdp {
  private id = 0;
  private pending = new Map<number, (v: any) => void>();
  private waiters: { method: string; resolve: () => void }[] = [];
  private ws: WebSocket;
  constructor(ws: WebSocket) {
    this.ws = ws;
    ws.onmessage = (e) => {
      const msg = JSON.parse(String(e.data));
      if (msg.id && this.pending.has(msg.id)) {
        this.pending.get(msg.id)!(msg.error ? Promise.reject(new Error(msg.error.message)) : msg.result);
        this.pending.delete(msg.id);
      } else if (msg.method) {
        this.waiters = this.waiters.filter((w) => (w.method === msg.method ? (w.resolve(), false) : true));
      }
    };
  }
  send(method: string, params: object = {}): Promise<any> {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((res) => this.pending.set(id, res));
  }
  once(method: string) {
    return new Promise<void>((resolve) => this.waiters.push({ method, resolve }));
  }
}

async function main() {
  const only = new Set(process.argv.slice(2));
  const cats = readLocalCategories();
  const posts = readLocalPosts().filter((p) => !only.size || only.has(path.basename(p.file, '.md')));
  fs.mkdirSync(OUT, { recursive: true });

  const port = 9300 + Math.floor(Math.random() * 500);
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'topq-covers-'));
  const chrome = spawn(findBrowser(), [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`,
    '--allow-file-access-from-files',
    '--hide-scrollbars',
    '--force-color-profile=srgb',
    'about:blank',
  ]);
  try {
    let version: { webSocketDebuggerUrl: string } | null = null;
    for (let i = 0; i < 50 && !version; i++) {
      await new Promise((r) => setTimeout(r, 200));
      version = await fetch(`http://127.0.0.1:${port}/json/version`).then((r) => r.json()).catch(() => null);
    }
    if (!version) throw new Error('Chrome did not start');
    const target = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' }).then((r) => r.json());
    const ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((r) => (ws.onopen = r));
    const cdp = new Cdp(ws);
    await cdp.send('Page.enable');

    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'topq-cover-html-'));
    for (const p of posts) {
      const slug = path.basename(p.file, '.md');
      const category = String(p.meta.category ?? '');
      const label = cats.find((c) => c.slug === category)?.name ?? 'TopQ Academy';
      const file = path.join(tmp, `${slug}.html`);
      fs.writeFileSync(file, coverHtml(slug, String(p.meta.title ?? slug), category, label));

      for (const [w, suffix] of [
        [1200, ''],
        [640, '-640'],
      ] as const) {
        await cdp.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: w / W, mobile: false });
        const loaded = cdp.once('Page.loadEventFired');
        await cdp.send('Page.navigate', { url: 'file:///' + file.replace(/\\/g, '/') });
        await loaded;
        await cdp.send('Runtime.evaluate', { expression: 'window.fit()', awaitPromise: true });
        const shot = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: w === 1200 ? 84 : 80 });
        fs.writeFileSync(path.join(OUT, `${slug}${suffix}.jpg`), Buffer.from(shot.data, 'base64'));
      }
      console.log(`cover: ${slug}`);
    }
    ws.close();
  } finally {
    chrome.kill();
  }
}

await main();
