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
import { ROUTES, NOINDEX, DEFAULT_OG_IMAGE, absoluteUrl, type RouteSeo } from '../src/seo/routes.ts';
import { JSON_LD_ID, serializeJsonLd, structuredDataFor } from '../src/seo/structuredData.ts';
import { renderPage } from './seo-pages.ts';
import { COURSES, missingSections } from '../src/data/courses.ts';
import { LEGAL_PAGES, legalPageProblems } from '../src/data/legal.ts';
import { BLOG_POSTS, blogPostProblems } from '../src/data/blog.ts';
import { ADMISSIONS, TRAINERS_PAGE, admissionsProblems, trainersProblems } from '../src/data/sitePages.ts';
import { ANALYTICS_POLICY_DATE, analyticsEnabled } from '../src/data/analytics.ts';
import { FEATURED_ORGS, INSIGHTS, insightProblems } from '../src/data/insights.ts';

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
  // Social preview image: the page's own (checked to exist below) or the site default.
  const image = seo.ogImage ?? DEFAULT_OG_IMAGE;
  metas.push(
    ['property', 'og:image', absoluteUrl(image.src)],
    ['property', 'og:image:width', String(image.width)],
    ['property', 'og:image:height', String(image.height)],
    ['property', 'og:image:alt', image.alt],
    ['name', 'twitter:image', absoluteUrl(image.src)]
  );
  for (const [kind, key, value] of metas) {
    html = replaceOne(html, metaTag(kind, key), `<meta ${kind}="${key}" content="${attr(value)}" />`, `meta ${key}`);
  }
  // og:type ("article" for blog posts), then article dates, og:url and canonical for indexable pages.
  const head: string[] = [`<meta property="og:type" content="${seo.article ? 'article' : 'website'}" />`];
  if (indexable && seo.article) {
    head.push(
      `<meta property="article:published_time" content="${attr(seo.article.publishedTime)}" />`,
      `<meta property="article:modified_time" content="${attr(seo.article.modifiedTime)}" />`,
      `<meta property="article:section" content="${attr(seo.article.section)}" />`
    );
  }
  if (indexable) {
    const url = absoluteUrl(seo.path);
    head.push(`<meta property="og:url" content="${attr(url)}" />`, `<link rel="canonical" href="${attr(url)}" />`);
  }
  html = replaceOne(html, /<meta property="og:type" content="website" ?\/?>/, head.join('\n    '), 'og:type');
  const jsonLd = structuredDataFor(seo);
  if (jsonLd) {
    html = replaceOne(
      html,
      /<\/head>/,
      `  <script type="application/ld+json" id="${JSON_LD_ID}">${serializeJsonLd(jsonLd)}</script>\n  </head>`,
      '</head>'
    );
  }
  // The italic serif is only painted early by the homepage headline; elsewhere it loads on demand.
  if (seo.path !== '/') {
    html = replaceOne(html, /\n\s*<link rel="preload" href="\/fonts\/playfair-display-italic-latin\.woff2"[^>]*>/, '', 'Playfair preload');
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

// Fees & Admissions and Trainers go live only with real details (src/data/sitePages.ts).
if (ADMISSIONS.published && admissionsProblems().length) {
  throw new Error(`prerender: /admissions is published but missing: ${admissionsProblems().join(', ')} (src/data/sitePages.ts)`);
}
if (TRAINERS_PAGE.published && trainersProblems().length) {
  throw new Error(`prerender: /trainers is published but missing: ${trainersProblems().join(', ')} (src/data/sitePages.ts)`);
}

// Research figures: each must name its report, link to it (https) and read "<figure> <label>".
for (const i of INSIGHTS) {
  const problems = insightProblems(i);
  if (problems.length) throw new Error(`prerender: research figure "${i.stat}" (${i.org}) is not publishable: ${problems.join('; ')} (src/data/insights.ts)`);
}
for (const org of FEATURED_ORGS) {
  if (!INSIGHTS.some((i) => i.org === org)) throw new Error(`prerender: featured source "${org}" has no figure in src/data/insights.ts`);
}

// Analytics needs its go-live date, which the Privacy Policy shows as "Last updated".
if (analyticsEnabled() && !ANALYTICS_POLICY_DATE) {
  throw new Error('prerender: GA4_MEASUREMENT_ID is set but ANALYTICS_POLICY_DATE is empty (src/data/analytics.ts)');
}

// Blog posts: valid dates and a description short enough for search results.
for (const p of BLOG_POSTS.filter((x) => x.published)) {
  const problems = blogPostProblems(p);
  if (problems.length) {
    throw new Error(`prerender: blog post "${p.slug}" is published but not ready: ${problems.join('; ')} (src/data/blog.ts)`);
  }
}

// Page-specific social images must be real files (public/ is copied into dist/ by Vite).
for (const route of ROUTES.filter((r) => r.public && r.ogImage)) {
  const src = route.ogImage!.src;
  if (!src.startsWith('/') || !fs.existsSync(path.join(DIST, src))) {
    throw new Error(`prerender: ogImage "${src}" for ${route.path} not found in public/`);
  }
}

// Sitemap dates must be real calendar dates (yyyy-mm-dd).
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
for (const route of ROUTES.filter((r) => r.public && r.lastmod)) {
  if (!ISO_DATE.test(route.lastmod!) || Number.isNaN(Date.parse(route.lastmod!))) {
    throw new Error(`prerender: lastmod "${route.lastmod}" for ${route.path} is not a yyyy-mm-dd date`);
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

// Sitemap from the same registry. <lastmod> only where the content carries a real date
// (blog posts, the blog index, legal pages); never the build date.
const sitemap =
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  ROUTES.filter((r) => r.public && r.robots.startsWith('index'))
    .map(
      (r) =>
        `  <url>\n    <loc>${text(absoluteUrl(r.path))}</loc>\n` +
        (r.lastmod ? `    <lastmod>${r.lastmod}</lastmod>\n` : '') +
        '  </url>\n'
    )
    .join('') +
  '</urlset>\n';
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemap);
written.push('sitemap.xml');

console.log(`prerender: wrote ${written.join(', ')}`);
