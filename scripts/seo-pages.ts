/**
 * TOPq Academy - static HTML content for prerendered public pages.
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

import { PATHWAYS, PATHWAYS_INTRO } from '../src/data/pathways.ts';
import { INSIGHTS, INSIGHTS_NOTE } from '../src/data/insights.ts';
import { FAQS } from '../src/data/faqs.ts';
import { CERTIFICATIONS } from '../src/data/certifications.ts';
import { HERO_H1_LEAD, HERO_KICKER, HERO_ROLES } from '../src/data/heroRoles.ts';
import { ACADEMY_SUMMARY, ADDRESS, EMAIL, FACEBOOK_URL, INSTAGRAM_URL, PHONE_DISPLAY, PHONE_E164, WHATSAPP_URL } from '../src/data/contact.ts';
import { SITE_NAME, TAGLINE, allRoutes, breadcrumbTrail } from '../src/seo/routes.ts';
import { COURSES, courseLinkText, coursePath, findCourse, type Course } from '../src/data/courses.ts';
import { ADVANTAGE_LINKS, PLACEMENT_HERO } from '../src/data/placement.ts';
import { LEGAL_PAGES, findLegalPage, type LegalPage } from '../src/data/legal.ts';
import {
  BLOG_INDEX,
  blogPath,
  byNewest,
  categoryFromPath,
  categoryName,
  categoryPath,
  formatDate,
  guidesForCourse,
  readingTime,
  relatedPosts,
  slugFromPath,
  wasUpdated,
  type BlogCategory,
  type BlogPost,
  type BlogSummary,
} from '../src/data/blog.ts';
import { liveCategories } from '../src/seo/blogRoutes.ts';
import { renderMarkdown } from '../src/lib/markdown.ts';
import { ABOUT, ADMISSIONS, CONTACT, COURSES_HUB, TRAINERS, TRAINERS_PAGE } from '../src/data/sitePages.ts';
import {
  CAREER_GUIDANCE_SECTION,
  FOR_YOU_ITEMS,
  MASTERCLASS_META,
  MASTERCLASS_PATH,
  NOT_FOR_YOU_ITEMS,
} from '../src/data/masterclass.ts';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const LEGAL_PATHS = new Set(LEGAL_PAGES.map((l) => l.path));

const section = (heading: string, body = '') => `<section><h2>${esc(heading)}</h2>${body}</section>`;
const p = (text: string) => `<p>${esc(text)}</p>`;

const publicRoute = (path: string) => allRoutes().find((r) => r.path === path && r.public);
const link = (path: string, label?: string) => {
  const r = publicRoute(path);
  return r ? `<a href="${r.path}">${esc(label ?? r.breadcrumb ?? 'Home')}</a>` : '';
};
const li = (html: string) => (html ? `<li>${html}</li>` : '');

/**
 * Main navigation, ordered like the site's own menus (Navbar, NavCourses, Footer):
 * the course hub with its course pages nested under it, then the other key pages.
 * Only public pages are linked; legal pages are in the footer.
 */
function nav(): string {
  const courses = COURSES.filter((c) => c.published)
    .map((c) => li(link(coursePath(c), `${c.shortName} Course`)))
    .join('');
  const items = [
    li(link('/')),
    publicRoute(COURSES_HUB.path) ? `<li>${link(COURSES_HUB.path)}${courses ? `<ul>${courses}</ul>` : ''}</li>` : '',
    li(link('/genai')),
    li(link(MASTERCLASS_PATH, 'Weekend AI Masterclass')),
    li(link('/placementdesk')),
    li(link('/aiimpact', 'AI Job Market Research')),
    li(link(BLOG_INDEX.path, 'Blog & Career Guides')),
    li(link(ABOUT.path, 'About TOPq Academy')),
    li(link(CONTACT.path, 'Contact Us')),
  ].join('');
  return `<nav aria-label="Main"><ul>${items}</ul></nav>`;
}

/** Visible breadcrumb trail; the same trail as the BreadcrumbList JSON-LD (routes.ts). */
function breadcrumbs(path: string): string {
  const route = publicRoute(path);
  const trail = route ? breadcrumbTrail(route) : [];
  if (trail.length < 2) return '';
  const items = trail
    .map((c, i) => (i === trail.length - 1 ? `<li aria-current="page">${esc(c.name)}</li>` : `<li><a href="${c.path}">${esc(c.name)}</a></li>`))
    .join('');
  return `<nav aria-label="Breadcrumb"><ol>${items}</ol></nav>`;
}

function footer(): string {
  const legal = allRoutes().filter((r) => r.public && LEGAL_PATHS.has(r.path))
    .map((r) => `<a href="${r.path}">${esc(r.breadcrumb ?? r.title)}</a>`)
    .join(' · ');
  return (
    `<footer><p>${esc(SITE_NAME)} · ${esc(TAGLINE)}</p>${p(ACADEMY_SUMMARY)}` +
    (legal ? `<p>${legal}</p>` : '') +
    `<address>${esc(ADDRESS)}<br>` +
    `<a href="tel:${PHONE_DISPLAY.replace(/\s+/g, '')}">${esc(PHONE_DISPLAY)}</a><br>` +
    `<a href="mailto:${EMAIL}">${esc(EMAIL)}</a></address>` +
    `<p>${[["Instagram", INSTAGRAM_URL], ["WhatsApp", WHATSAPP_URL], ["Facebook", FACEBOOK_URL]].filter(([, u]) => u).map(([l, u]) => `<a href="${u}" rel="noopener">${l}</a>`).join(" · ")}</p></footer>`
  );
}

function hero(kicker: string, title: string, description?: string, tagline?: string): string {
  return `<header>${p(kicker)}<h1>${esc(title)}</h1>${tagline ? p(tagline) : ''}${description ? p(description) : ''}</header>`;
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
    p('Explore the research, industry signals and emerging opportunities shaping the next generation of AI engineering careers.') +
      `<ul>${INSIGHTS.map((i) => `<li>${esc(i.stat)}: ${esc(i.summary)} Source: <a href="${esc(i.url)}" rel="noopener">${esc(i.report)}</a>, ${esc(i.org)}.</li>`).join('')}</ul>` +
      p(INSIGHTS_NOTE)
  );

const pathways = () =>
  section(
    'Our Learning Pathways',
    p(PATHWAYS_INTRO) +
      PATHWAYS.map((x) => {
        // same link as the pathway card (CourseTracks): published course pages only
        const c = COURSES.find((y) => y.pathway === x.name && y.published);
        const link = c ? `<p><a href="${coursePath(c)}">${esc(courseLinkText(c))}</a></p>` : '';
        return `<article><h3>${esc(x.name)}</h3>${p(x.desc)}${link}</article>`;
      }).join('') +
      `<p><a href="/courses">Compare all courses</a> · <a href="/blog">Career guides</a></p>`
  );

const ecosystem = () =>
  section(
    'Enterprise Ecosystem We Prepare You For',
    p(
      'Our curricula align with production engineering stacks used across global and Indian technology enterprises including Accenture, Infosys, TCS, Wipro, Google, Meta, Intel, NVIDIA, Qualcomm, SAP, Bosch, Siemens, Samsung, Cisco, Dell, HP, Zoho, Paytm, Goldman Sachs, Uber and Atlassian.'
    )
  );
// TopQAdvantage: heading plus the links under it (the page being viewed is left out)
const advantage = (current: string) =>
  section(
    'The TOPq Academy Advantage',
    p('1-on-1 AI mentorship, production-ready GitHub AI portfolios, technical mock AI interviews and direct hiring partner referrals.') +
      `<p>${ADVANTAGE_LINKS.filter((l) => l.href !== current)
        .map((l) => link(l.href, l.label))
        .filter(Boolean)
        .join(' · ')}</p>`
  );
const alumni = () =>
  section(
    'Meet the Minds Building the Future.',
    p(
      'TOPq Academy learners and alumni work across technology and enterprise organizations including Deloitte, Infosys, Ecolab, Philips, AWS, Schneider Electric, IBM, Eli Lilly and emerging AI startups.'
    ) + `<p><a href="/placementdesk">Explore Placement &amp; Internship Support</a> · <a href="/courses">Compare AI &amp; Data Courses</a></p>`
  );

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

const leadCapture = () =>
  section(
    'A little curiosity. A lot of possibility.',
    p('Tell us where you are today. Our lead faculty will help you map out your AI, Generative AI or Data Science learning roadmap. Campus: Saraswathipuram, Mysore · Online Batches Available.') +
      `<p><a href="/contact">Contact TOPq Academy or book a free 1-on-1 guidance call</a> · <a href="/courses">Compare all courses</a></p>`
  );

const ul = (items: string[]) => `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;
const publishedCourses = () => COURSES.filter((c) => c.published);

// AboutPage (src/pages/SitePages.tsx)
const aboutPage = () =>
  hero(ABOUT.kicker, `${ABOUT.titleLine1} ${ABOUT.titleLine2}`, ABOUT.intro, ABOUT.tagline) +
  ABOUT.sections.map((s) => section(s.heading, (s.paragraphs ?? []).map(p).join('') + (s.items ? ul(s.items) : ''))).join('') +
  section('What You Can Study', `<ul>${publishedCourses().map((c) => `<li><a href="${coursePath(c)}">${esc(c.shortName)}</a> (${esc(c.duration)})</li>`).join('')}</ul>`) +
  `<p><a href="${COURSES_HUB.path}">All courses</a> · <a href="/placementdesk">Placement Desk</a> · <a href="${CONTACT.path}">Contact us</a></p>`;

// ContactPage (src/pages/SitePages.tsx)
const contactPage = () =>
  hero(CONTACT.kicker, `${CONTACT.titleLine1} ${CONTACT.titleLine2}`, CONTACT.intro) +
  section(
    'Contact Details',
    `<address><ul>` +
      `<li>Call: <a href="tel:${PHONE_E164}">${esc(PHONE_DISPLAY)}</a></li>` +
      `<li>WhatsApp: <a href="${WHATSAPP_URL}" rel="noopener">${esc(PHONE_DISPLAY)}</a></li>` +
      `<li>Email: <a href="mailto:${EMAIL}">${esc(EMAIL)}</a></li>` +
      `<li>Campus: ${esc(ADDRESS)} (<a href="${esc(CONTACT.mapsUrl)}" rel="noopener">Get directions</a>)</li>` +
      (INSTAGRAM_URL ? `<li>Instagram: <a href="${INSTAGRAM_URL}" rel="noopener">@topq_academy</a></li>` : '') +
      `</ul></address>`
  ) +
  section('Online or On Campus', ul(['Live online batches: join interactive live classes from anywhere.', 'Mysore campus: in-person batches at our campus in Saraswathipuram, Mysore.'])) +
  leadCapture();

// CoursesHubPage (src/pages/SitePages.tsx)
const coursesHubPage = () =>
  hero(COURSES_HUB.kicker, `${COURSES_HUB.titleLine1} ${COURSES_HUB.titleLine2}`, COURSES_HUB.intro) +
  publishedCourses()
    .map((c) => {
      const desc = PATHWAYS.find((pw) => pw.name === c.pathway)?.desc ?? c.seoDescription;
      return (
        `<article><h2><a href="${coursePath(c)}">${esc(c.shortName)}</a></h2>${p(desc)}` +
        p(`Duration: ${c.duration}. Learning mode: ${c.mode}.${c.curriculum.length ? ` ${c.curriculum.length} modules.` : ''}`) +
        (c.technologies.length ? p(`Key tools: ${c.technologies.slice(0, 5).join(', ')}.`) : '') +
        (c.careers.length ? p(`Leads to: ${c.careers.slice(0, 3).join(', ')}.`) : '') +
        `<p><a href="${coursePath(c)}">${esc(courseLinkText(c))}</a></p></article>`
      );
    })
    .join('') +
  section('Which Course Fits You?', p('All pathways run for 12 weeks, online or at our Mysore campus. Ask a mentor for a free 1-on-1 call to choose.')) +
  `<p><a href="/blog/ai-engineer-vs-ml-engineer-vs-data-scientist">AI Engineer vs ML Engineer vs Data Scientist</a> · <a href="/blog/data-science-vs-data-engineering">Data Science vs Data Analytics vs Data Engineering</a></p>` +
  `<p><a href="/genai">Generative AI &amp; Multi-Agent Engineering</a> · <a href="/placementdesk">Placement Desk</a> · <a href="${ABOUT.path}">About TOPq Academy</a></p>`;

// AdmissionsPage / TrainersPage: only rendered once published (routes.ts keeps drafts out)
const admissionsPage = () =>
  hero(ADMISSIONS.kicker, `${ADMISSIONS.titleLine1} ${ADMISSIONS.titleLine2}`, ADMISSIONS.intro) +
  section('Admission Steps', `<ol>${ADMISSIONS.steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>`) +
  section('Duration & Learning Modes', ul([`Every pathway runs for ${ADMISSIONS.duration}.`, ...ADMISSIONS.modes])) +
  section('Who Can Join', ul(ADMISSIONS.eligibility)) +
  section('Course Fees', ul(ADMISSIONS.fees.map((f) => `${COURSES.find((c) => c.slug === f.course)?.shortName ?? f.course}: ${f.fee}${f.note ? ` (${f.note})` : ''}`)) + ul(ADMISSIONS.paymentOptions)) +
  section('Upcoming Batches', ul(ADMISSIONS.batches.map((b) => `${COURSES.find((c) => c.slug === b.course)?.shortName ?? b.course}, ${b.mode}: ${b.schedule}, starts ${b.starts}`))) +
  section('Refunds & Deferrals', p(ADMISSIONS.refundPolicy));

const trainersPage = () =>
  hero(TRAINERS_PAGE.kicker, `${TRAINERS_PAGE.titleLine1} ${TRAINERS_PAGE.titleLine2}`, TRAINERS_PAGE.intro) +
  TRAINERS.map((t) => `<article><h2>${esc(t.name)}</h2>${p(t.role)}${p(t.bio)}${ul(t.expertise)}</article>`).join('');

// WeekendMasterclassPage (src/pages/WeekendMasterclassPage.tsx)
const weekendMasterclassPage = () =>
  hero(
    MASTERCLASS_META.heroLabel,
    `${MASTERCLASS_META.heroHeadlineLine1} ${MASTERCLASS_META.heroHeadlineLine2}`,
    MASTERCLASS_META.heroDescription,
    MASTERCLASS_META.heroSubline
  ) +
  section(
    MASTERCLASS_META.qualificationHeading,
    `<article><h3>This Masterclass Is For You If:</h3>${ul(FOR_YOU_ITEMS)}</article>` +
      `<article><h3>This Masterclass Is Not For You If:</h3>${ul(NOT_FOR_YOU_ITEMS)}</article>` +
      p(MASTERCLASS_META.qualificationClosing)
  ) +
  section(
    CAREER_GUIDANCE_SECTION.heading,
    p(CAREER_GUIDANCE_SECTION.intro) +
      ul(CAREER_GUIDANCE_SECTION.highlights.map((h) => `${h.title}: ${h.desc}`)) +
      `<p>${CAREER_GUIDANCE_SECTION.links.map((l) => `<a href="${l.href}">${esc(l.label)}</a>`).join(' · ')}</p>`
  ) +
  section(MASTERCLASS_META.finalHeadline);

const PAGES: Record<string, () => string> = {
  [ABOUT.path]: aboutPage,
  [CONTACT.path]: contactPage,
  [COURSES_HUB.path]: coursesHubPage,
  [ADMISSIONS.path]: admissionsPage,
  [TRAINERS_PAGE.path]: trainersPage,
  [MASTERCLASS_PATH]: weekendMasterclassPage,
  // HomePage + HeroSection
  '/': () =>
    `<header>${p(HERO_KICKER.join(' · '))}` +
    `<h1>${esc(HERO_H1_LEAD)} Become a ${esc(HERO_ROLES.join(', '))}</h1></header>` +
    genAiSystems() + insights() + pathways() + ecosystem() + advantage('/') + certifications() + alumni(),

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
      'AI Job Market Research',
      'How Artificial Intelligence is Reshaping Tech Employment',
      'What the World Economic Forum, McKinsey Global Institute and recent Indian job-market reports say about how AI is changing tech work, with a link to every source.'
    ) +
    insights() +
    `<p><a href="/courses">Compare AI &amp; data courses in Mysore</a> · <a href="/placementdesk">Placement &amp; internship support in Mysore</a> · <a href="/blog/ai-engineer-vs-ml-engineer-vs-data-scientist">Which AI career fits you?</a> · <a href="/blog">All career guides</a></p>` +
    leadCapture(),

  // PlacementDeskPage
  '/placementdesk': () =>
    hero(
      PLACEMENT_HERO.kicker,
      `${PLACEMENT_HERO.titleLine1} ${PLACEMENT_HERO.titleLine2}`,
      PLACEMENT_HERO.description
    ) + ecosystem() + advantage('/placementdesk') + alumni() + faq() + leadCapture(),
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
    (() => {
      const guides = guidesForCourse(c.slug, blog.summaries);
      return guides.length ? section('Guides for This Pathway', `<ul>${guides.map((g) => `<li><a href="${blogPath(g.slug)}">${esc(g.title)}</a></li>`).join('')}</ul>`) : '';
    })() +
    leadCapture()
  );
}

// LegalPage (src/pages/LegalPage.tsx) - same sections, same order
function legalPage(l: LegalPage): string {
  return (
    hero(l.lastUpdated ? `Last updated · ${l.lastUpdated}` : 'TOPq Academy · Legal', `${l.titleLine1} ${l.titleLine2}`, l.intro) +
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

/* ---------------------------------------------------------------- blog */

/** Blog data for this build (set by the prerender script from content/blog). */
const blog = { posts: [] as BlogPost[], summaries: [] as BlogSummary[], categories: [] as BlogCategory[] };
export function setBlogData(posts: BlogPost[], summaries: BlogSummary[], categories: BlogCategory[]) {
  blog.posts = posts;
  blog.summaries = [...summaries].sort(byNewest);
  blog.categories = categories;
}

const postCard = (b: BlogSummary, h: 'h2' | 'h3' = 'h2') =>
  `<article><${h}><a href="${blogPath(b.slug)}">${esc(b.title)}</a></${h}>` +
  `<p><time datetime="${b.publishedAt}">${esc(formatDate(b.publishedAt))}</time> · ${esc(categoryName(blog.categories, b.category))} · ${esc(readingTime(b.wordCount))}</p>${p(b.excerpt)}</article>`;

const topicLinks = () =>
  `<nav aria-label="Blog topics"><ul><li><a href="${BLOG_INDEX.path}">All articles</a></li>` +
  liveCategories(blog.categories, blog.summaries)
    .map((c) => `<li><a href="${categoryPath(c.slug)}">${esc(c.name)}</a></li>`)
    .join('') +
  '</ul></nav>';

// BlogIndexPage (src/pages/BlogPage.tsx): every published post is linked here
function blogIndex(): string {
  return (
    hero('TOPq Academy · Blog', `${BLOG_INDEX.titleLine1} ${BLOG_INDEX.titleLine2}`, BLOG_INDEX.intro) +
    topicLinks() +
    blog.summaries.map((b) => postCard(b)).join('')
  );
}

// BlogCategoryPage
function blogCategory(c: BlogCategory): string {
  return (
    hero('TOPq Academy Blog · Topic', `${c.name} Articles & Guides`, c.description) +
    topicLinks() +
    blog.summaries
      .filter((b) => b.category === c.slug)
      .map((b) => postCard(b))
      .join('')
  );
}

// BlogPostPage / BlogArticle (src/pages/BlogPage.tsx) - same sections, same order
function blogPost(b: BlogPost): string {
  const c = COURSES.find((x) => x.slug === b.relatedCourse && x.published);
  const cat = blog.categories.find((x) => x.slug === b.category);
  const related = relatedPosts(b, blog.summaries, 3);
  const dates =
    `<time datetime="${b.publishedAt}">${esc(formatDate(b.publishedAt))}</time>` +
    (wasUpdated(b) ? ` · Updated <time datetime="${b.modifiedAt}">${esc(formatDate(b.modifiedAt))}</time>` : '');
  const img = b.featuredImage
    ? `<figure><img src="${esc(b.featuredImage)}" alt="${esc(b.featuredImageAlt ?? '')}" width="1200" height="630" /></figure>`
    : '';
  return (
    `<article><header>${cat ? `<p><a href="${categoryPath(cat.slug)}">${esc(cat.name)}</a></p>` : ''}<h1>${esc(b.title)}</h1>${p(b.excerpt)}` +
    `<p>By ${esc(b.authorName)} · ${dates} · ${esc(readingTime(b.wordCount))}</p></header>${img}` +
    renderMarkdown(b.content).html +
    (c ? `<p><a href="${coursePath(c)}">Explore the ${esc(c.shortName)} course</a></p>` : '') +
    '</article>' +
    (related.length ? section('Related articles', related.map((r) => postCard(r, 'h3')).join('')) : '') +
    `<p><a href="${BLOG_INDEX.path}">More articles on the TOPq Academy blog</a></p>`
  );
}

/** Static body HTML for a public route, or null if the route has none. */
export function renderPage(path: string): string | null {
  const course = findCourse(path);
  const legal = findLegalPage(path);
  const catSlug = categoryFromPath(path);
  const cat = catSlug ? blog.categories.find((c) => c.slug === catSlug) : undefined;
  const slug = path.startsWith(`${BLOG_INDEX.path}/`) ? slugFromPath(path) : '';
  const post = slug ? blog.posts.find((x) => x.slug === slug) : undefined;
  const page =
    PAGES[path] ??
    (path === BLOG_INDEX.path
      ? blogIndex
      : course
        ? () => coursePage(course)
        : legal
          ? () => legalPage(legal)
          : cat
            ? () => blogCategory(cat)
            : post
              ? () => blogPost(post)
              : undefined);
  if (!page) return null;
  return `${nav()}<main>${breadcrumbs(path)}${page()}</main>${footer()}`;
}
