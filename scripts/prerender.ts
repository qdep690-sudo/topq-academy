/**
 * TopQ Academy - build-time prerender (runs after `vite build`).
 *
 * For every public route in src/seo/routes.ts it writes a static HTML file
 * with that route's <title>, description, robots, canonical, Open Graph and
 * Twitter tags, plus readable page content inside #root:
 *   /            -> dist/index.html
 *   /genai       -> dist/genai.html        (served at /genai via cleanUrls)
 * It also writes dist/shell.html (noindex app shell for private routes) and
 * dist/sitemap.xml generated from the same route registry.
 *
 * The client bundle is untouched: React mounts with createRoot() and replaces
 * the static content, so animations and WebGL behave exactly as before.
 *
 * Run: node --experimental-strip-types scripts/prerender.ts
 */

import fs from 'node:fs';
import path from 'node:path';
import { ROUTES, NOINDEX, absoluteUrl, type RouteSeo } from '../src/seo/routes.ts';
import { JSON_LD_ID, serializeJsonLd, structuredDataFor } from '../src/seo/structuredData.ts';
import { renderPage } from './seo-pages.ts';
import { COURSES, missingSections } from '../src/data/courses.ts';
import { LEGAL_PAGES, legalPageProblems } from '../src/data/legal.ts';
import { BLOG_POSTS, blogPostProblems } from '../src/data/blog.ts';

const DIST = path.resolve('dist');
const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');

const attr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const text = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Replace exactly one match, failing the build if the template changed shape. */
function replaceOne(html: string, re: RegExp, value: string, label: string): string {
  const matches = html.match(new RegExp(re.source, 'g'));
  if (!matches || matches.length !== 1) {
    throw new Error(`prerender: expected exactly one ${label} in dist/index.html, found ${matches?.length ?? 0}`);
  }
  return html.replace(re, value);
}

const ROOT_EMPTY = /<div id="root"><\/div>/;
if (!ROOT_EMPTY.test(template)) {
  throw new Error('prerender: dist/index.html has no empty <div id="root"></div> (already prerendered?)');
}

function metaTag(kind: 'name' | 'property', key: string) {
  return new RegExp(`<meta ${kind}="${key.replace(':', '\\:')}" content="[^"]*" ?/?>`);
}

function buildHtml(seo: RouteSeo, body: string | null): string {
  const indexable = seo.robots.startsWith('index');
  let html = template;
  html = replaceOne(html, /<title>[^<]*<\/title>/, `<title>${text(seo.title)}</title>`, '<title>');
  const metas: [kind: 'name' | 'property', key: string, value: string][] = [
    ['name', 'description', seo.description],
    ['name', 'robots', seo.robots],
    ['property', 'og:title', seo.title],
    ['property', 'og:description', seo.description],
    ['name', 'twitter:title', seo.title],
    ['name', 'twitter:description', seo.description],
  ];
  for (const [kind, key, value] of metas) {
    html = replaceOne(html, metaTag(kind, key), `<meta ${kind}="${key}" content="${attr(value)}" />`, `meta ${key}`);
  }
  if (indexable) {
    const url = absoluteUrl(seo.path);
    html = replaceOne(
      html,
      /<meta property="og:type" content="website" ?\/?>/,
      `<meta property="og:type" content="website" />\n    <meta property="og:url" content="${attr(url)}" />\n    <link rel="canonical" href="${attr(url)}" />`,
      'og:type'
    );
  }
  const jsonLd = structuredDataFor(seo);
  if (jsonLd) {
    html = replaceOne(
      html,
      /<\/head>/,
      `  <script type="application/ld+json" id="${JSON_LD_ID}">${serializeJsonLd(jsonLd)}</script>\n  </head>`,
      '</head>'
    );
  }
  if (body) {
    html = replaceOne(html, ROOT_EMPTY, `<div id="root"><div class="seo-fallback">${body}</div></div>`, '#root');
  }
  return html;
}

const outFile = (routePath: string) => path.join(DIST, routePath === '/' ? 'index.html' : `${routePath.slice(1)}.html`);
const written: string[] = [];

// Never publish a thin course page: every section must be filled in first.
for (const c of COURSES.filter((x) => x.published)) {
  const missing = missingSections(c);
  if (missing.length) {
    throw new Error(`prerender: course "${c.slug}" is published but missing: ${missing.join(', ')} (src/data/courses.ts)`);
  }
}

// Legal pages go live only after review: no open [TO CONFIRM: ...] markers, a Last updated date.
for (const p of LEGAL_PAGES.filter((x) => x.published)) {
  const problems = legalPageProblems(p);
  if (problems.length) {
    throw new Error(`prerender: legal page "${p.path}" is published but not ready: ${problems.join('; ')} (src/data/legal.ts)`);
  }
}

// Blog posts: valid dates and a description short enough for search results.
for (const p of BLOG_POSTS.filter((x) => x.published)) {
  const problems = blogPostProblems(p);
  if (problems.length) {
    throw new Error(`prerender: blog post "${p.slug}" is published but not ready: ${problems.join('; ')} (src/data/blog.ts)`);
  }
}

for (const route of ROUTES.filter((r) => r.public)) {
  const body = renderPage(route.path);
  if (!body) throw new Error(`prerender: no static content defined for public route ${route.path}`);
  const file = outFile(route.path);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, buildHtml(route, body));
  written.push(path.relative(DIST, file));
}

// App shell for private routes (/login, /register, /dashboard, /admin/*): noindex, no content.
fs.writeFileSync(
  path.join(DIST, 'shell.html'),
  buildHtml({ path: '', title: 'TopQ Academy', description: ROUTES[0].description, robots: NOINDEX, public: false }, null)
);
written.push('shell.html');

// Sitemap from the same registry (no <lastmod>: a build date would not reflect real content changes).
const sitemap =
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  ROUTES.filter((r) => r.public && r.robots.startsWith('index'))
    .map((r) => `  <url>\n    <loc>${text(absoluteUrl(r.path))}</loc>\n  </url>\n`)
    .join('') +
  '</urlset>\n';
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemap);
written.push('sitemap.xml');

console.log(`prerender: wrote ${written.join(', ')}`);
