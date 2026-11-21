/**
 * TopQ Academy - static HTML content for prerendered public pages.
 *
 * This mirrors the text the React pages render (headings, intro copy,
 * pathways, FAQs, contact details) so crawlers that don't run JavaScript
 * (social previews, some search engines) still receive meaningful HTML.
 * React's createRoot() replaces it on load, so visitors never see it unless
 * JavaScript is unavailable.
 *
 * Shared lists are imported from src/data so they cannot drift. Page-hero
 * copy is mirrored from the page components named in each comment: when
 * you change a hero there, update it here too.
 */

import { PATHWAYS } from '../src/data/pathways.ts';
import { FAQS } from '../src/data/faqs.ts';
import { CERTIFICATIONS } from '../src/data/certifications.ts';
import { HERO_ROLES } from '../src/data/heroRoles.ts';
import { ADDRESS, EMAIL, FACEBOOK_URL, INSTAGRAM_URL, PHONE_DISPLAY, WHATSAPP_URL } from '../src/data/contact.ts';
import { ROUTES, SITE_NAME, TAGLINE } from '../src/seo/routes.ts';
import { COURSES, coursePath, findCourse, type Course } from '../src/data/courses.ts';
import { PLACEMENT_HERO } from '../src/data/placement.ts';
import { findLegalPage, type LegalPage } from '../src/data/legal.ts';
import { BLOG_INDEX, blogPath, findBlogPost, formatDate, publishedPosts, type BlogPost } from '../src/data/blog.ts';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const section = (heading: string, body = '') => `<section><h2>${esc(heading)}</h2>${body}</section>`;
const p = (text: string) => `<p>${esc(text)}</p>`;

function nav(): string {
  const links = ROUTES.filter((r) => r.public && !r.post)
    .map((r) => `<li><a href="${r.path}">${esc(r.breadcrumb ?? 'Home')}</a></li>`)
    .join('');
  return `<nav aria-label="Main"><ul>${links}</ul></nav>`;
}

function footer(): string {
  return (
    `<footer><p>${esc(SITE_NAME)} · ${esc(TAGLINE)}</p>` +
    `<address>${esc(ADDRESS)}<br>` +
    `<a href="tel:${PHONE_DISPLAY.replace(/\s+/g, '')}">${esc(PHONE_DISPLAY)}</a><br>` +
    `<a href="mailto:${EMAIL}">${esc(EMAIL)}</a></address>` +
    `<p>${[["Instagram", INSTAGRAM_URL], ["WhatsApp", WHATSAPP_URL], ["Facebook", FACEBOOK_URL]].filter(([, u]) => u).map(([l, u]) => `<a href="${u}" rel="noopener">${l}</a>`).join(" · ")}</p></footer>`
  );
}

function hero(kicker: string, title: string, description?: string): string {
  return `<header>${p(kicker)}<h1>${esc(title)}</h1>${description ? p(description) : ''}</header>`;
}

// Section copy mirrored from the components (src/components/*.tsx)
const genAiSystems = () =>
  section(
    'Interactive Gen AI Systems & Agent Pipelines',
    p('Watch a request travel through a production multi-agent system. Select a pillar, or tap any agent, to trace the route you will learn to build.')
  );

const insights = () =>
  section(
    'The future of work is being rewritten. Are you ready?',
    p('Explore the research, industry signals and emerging opportunities shaping the next generation of AI engineering careers.')
  );

const pathways = () =>
  section(
    'Our Learning Pathways',
    p('Industry-aligned immersive curricula designed to take you from foundational understanding to shipping production architectures.') +
      PATHWAYS.map((x) => `<article><h3>${esc(x.name)}</h3>${p(x.desc)}</article>`).join('')
  );

const ecosystem = () => section('Enterprise Ecosystem We Prepare You For');
const advantage = () => section('The TopQ Advantage');
const alumni = () => section('Meet the Minds Building the Future.');

const certifications = () =>
  section(
    'Industry-Recognized Certifications',
    p('Build expertise. Validate your skills. Stand out in the AI industry.') +
      `<ul>${CERTIFICATIONS.map((c) => `<li>${esc(`${c.provider}: ${c.name}`)}</li>`).join('')}</ul>`
  );

const faq = () =>
  section(
    'Frequently Asked Questions',
    FAQS.map((f) => `<h3>${esc(f.q)}</h3>${p(f.a)}`).join('')
  );

const leadCapture = () => section('A little curiosity. A lot of possibility.');

const PAGES: Record<string, () => string> = {
  // HomePage + HeroSection
  '/': () =>
    `<header>${p('TOPq Academy · AI Engineering & Technology')}` +
    `<h1>Welcome to TOPq Academy. Become a ${esc(HERO_ROLES.join(', '))}</h1></header>` +
    genAiSystems() + insights() + pathways() + ecosystem() + advantage() + certifications() + alumni(),

  // GenAIPage
  '/genai': () =>
    hero(
      'Dedicated Pathways · Online & Mysore Campus',
      'Generative AI & Multi-Agent Engineering Cohorts',
      'Move past basic prompt templates. Master production architectures: LangGraph state machines, Model Context Protocol (MCP), fine-tuning local SLMs, vLLM continuous batching, and zero-trust LLM security.'
    ) + pathways() + genAiSystems() + leadCapture(),

  // AIImpactPage
  '/aiimpact': () =>
    hero(
      'Market Intelligence & Live Supabase Signals',
      'How Artificial Intelligence is Reshaping Tech Employment',
      'Data aggregated from the World Economic Forum, Stanford AI Index, and McKinsey Global Institute showing the 140%+ surge in demand for AI System Architects and Multi-Agent Orchestrators.'
    ) + insights() + leadCapture(),

  // PlacementDeskPage
  '/placementdesk': () =>
    hero(
      PLACEMENT_HERO.kicker,
      `${PLACEMENT_HERO.titleLine1} ${PLACEMENT_HERO.titleLine2}`,
      PLACEMENT_HERO.description
    ) + ecosystem() + advantage() + alumni() + faq() + leadCapture(),
};

// CoursePage (src/pages/CoursePage.tsx) - same sections, same order
function coursePage(c: Course): string {
  const list = (items: string[]) => `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;
  return (
    hero(`Learning Pathway · ${c.mode}`, `${c.titleLine1} ${c.titleLine2}`, c.overview[0]) +
    section('Course Overview', c.overview.map(p).join('') + p(`Learning mode: ${c.mode}. Duration: ${c.duration}.`)) +
    section('Curriculum', `<ol>${c.curriculum.map((m) => `<li><h3>${esc(m.title)}</h3>${m.topics.length ? list(m.topics) : ''}</li>`).join('')}</ol>`) +
    section('Technologies You Will Use', list(c.technologies)) +
    section('Practical Projects', list(c.projects)) +
    section('Career Opportunities', list(c.careers)) +
    section('Frequently Asked Questions', c.faqs.map((f) => `<h3>${esc(f.q)}</h3>${p(f.a)}`).join('')) +
    leadCapture()
  );
}

// LegalPage (src/pages/LegalPage.tsx) - same sections, same order
function legalPage(l: LegalPage): string {
  return (
    hero(l.lastUpdated ? `Last updated · ${l.lastUpdated}` : 'TopQ Academy · Legal', `${l.titleLine1} ${l.titleLine2}`, l.intro) +
    l.sections
      .map((s) =>
        section(
          s.heading,
          (s.items ? `<ul>${s.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : '') + (s.paragraphs ?? []).map(p).join('')
        )
      )
      .join('')
  );
}

// BlogIndexPage (src/pages/BlogPage.tsx)
function blogIndex(): string {
  return (
    hero('TopQ Academy · Blog', `${BLOG_INDEX.titleLine1} ${BLOG_INDEX.titleLine2}`, BLOG_INDEX.intro) +
    publishedPosts()
      .map(
        (b) =>
          `<article><h2><a href="${blogPath(b)}">${esc(b.title)}</a></h2>` +
          `<p><time datetime="${b.datePublished}">${esc(formatDate(b.datePublished))}</time> · ${esc(b.category)}</p>${p(b.excerpt)}</article>`
      )
      .join('')
  );
}

// BlogPostPage (src/pages/BlogPage.tsx) - same sections, same order
function blogPost(b: BlogPost): string {
  const c = COURSES.find((x) => x.slug === b.relatedCourse && x.published);
  return (
    `<article><header>${p(`${b.category} · ${formatDate(b.datePublished)}`)}<h1>${esc(b.title)}</h1>${p(b.excerpt)}</header>` +
    b.sections
      .map((s) =>
        section(s.heading, (s.paragraphs ?? []).map(p).join('') + (s.items ? `<ul>${s.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : ''))
      )
      .join('') +
    (c ? `<p><a href="${coursePath(c)}">Explore the ${esc(c.shortName)} pathway</a></p>` : '') +
    `<p><a href="${BLOG_INDEX.path}">More guides on the TopQ Academy blog</a></p></article>`
  );
}

/** Static body HTML for a public route, or null if the route has none. */
export function renderPage(path: string): string | null {
  const course = findCourse(path);
  const legal = findLegalPage(path);
  const post = findBlogPost(path);
  const page =
    PAGES[path] ??
    (path === BLOG_INDEX.path
      ? blogIndex
      : course
        ? () => coursePage(course)
        : legal
          ? () => legalPage(legal)
          : post
            ? () => blogPost(post)
            : undefined);
  if (!page) return null;
  return `${nav()}<main>${page()}</main>${footer()}`;
}
