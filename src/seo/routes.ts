/**
 * TOPq Academy - SEO route registry
 *
 * Single source of truth for per-route metadata. Used at runtime by
 * `applySeo` (client-side navigation) and at build time by the prerender
 * script, so keep this file dependency-free plain data (no React imports,
 * no TS-only syntax such as enums) so Node can load it directly.
 *
 * Copy rules: describe only what the site itself states. No unverified
 * claims (placement %, partner counts, accreditation) in metadata.
 */

import { COURSES, coursePath } from '../data/courses.ts';
import { LEGAL_PAGES, legalLastModified } from '../data/legal.ts';
import { BLOG_INDEX } from '../data/blog.ts';
import type { OgImage } from '../data/ogImage.ts';
import { ABOUT, ADMISSIONS, CONTACT, COURSES_HUB, TRAINERS_PAGE } from '../data/sitePages.ts';
import { MASTERCLASS_META } from '../data/masterclass.ts';

export const SITE_URL = 'https://topqacademy.com';
export const SITE_NAME = 'TOPq Academy';
export const TAGLINE = 'Learn. Build. Innovate.';

export const INDEX = 'index, follow, max-image-preview:large';
export const NOINDEX = 'noindex, nofollow';

/** Site-wide social preview (public/og-image.png); pages may override it with `ogImage`. */
export const DEFAULT_OG_IMAGE: OgImage = {
  src: '/og-image.png',
  width: 1200,
  height: 630,
  alt: 'TOPq Academy – Learn. Build. Innovate. Generative AI, AI & ML Engineering, Data Science & Data Engineering.',
};

/** Open Graph article metadata (blog posts). ISO dates. */
export interface ArticleMeta {
  publishedTime: string;
  modifiedTime: string;
  section: string;
}

export interface RouteSeo {
  /** Canonical path (no trailing slash; '/' for home). */
  path: string;
  title: string;
  description: string;
  robots: string;
  /** Include in sitemap.xml / prerender as a public page. */
  public: boolean;
  /** Breadcrumb label (public pages other than home). */
  breadcrumb?: string;
  /** Set for course landing pages (slug in src/data/courses.ts). */
  course?: string;
  /** Set for blog posts (the post's slug). */
  post?: string;
  /** Blog index page. */
  blogIndex?: boolean;
  /** Blog category listing page (the category's slug). */
  blogCategoryPage?: string;
  /** Blog posts: the category crumb between Blog and the post. */
  blogCategory?: Crumb;
  /** Blog posts: BlogPosting structured data, from the post itself. */
  blogPosting?: BlogPostingData;
  /** Blog index / category pages: the posts listed (ItemList / Blog structured data). */
  blogList?: BlogListItem[];
  /** Unpublished content: routed on the dev server only, a 404 in production. */
  draft?: boolean;
  /** Site pages with their own structured data (src/data/sitePages.ts). */
  page?: 'about' | 'contact' | 'coursesHub';
  /** The search phrase this page is written to rank for (reference only, not output). */
  primaryKeyword?: string;
  /** Sitemap <lastmod> (ISO yyyy-mm-dd). Set only from a real content date, never the build date. */
  lastmod?: string;
  /** Blog posts: og:type "article" plus article:* tags. Other pages are og:type "website". */
  article?: ArticleMeta;
  /** Social preview image; DEFAULT_OG_IMAGE when omitted. */
  ogImage?: OgImage;
}

export interface BlogPostingData {
  headline: string;
  description: string;
  image: string;
  datePublished: string;
  dateModified: string;
  section: string;
  keywords: string[];
  wordCount: number;
  author: { name: string; url?: string; jobTitle?: string } | null; // null = the academy
}

export interface BlogListItem {
  headline: string;
  path: string;
  datePublished: string;
  dateModified: string;
}

export const ROUTES: RouteSeo[] = [
  {
    path: '/',
    // Brand + institute. "Courses in Mysore" belongs to /courses (no two pages on one query).
    title: 'TOPq Academy | AI Training Institute in Mysore (Mysuru)',
    description:
      'Looking for the best AI training institute in Mysore (Mysuru)? TOPq Academy offers hands-on Artificial Intelligence, Generative AI & Data Science training.',
    robots: INDEX,
    public: true,
    primaryKeyword: 'Best AI training institute in Mysore',
  },
  {
    path: '/genai',
    title: 'Agentic AI & Multi-Agent Courses in Mysore | TOPq Academy',
    description:
      'Agentic AI training in Mysore, Karnataka and online: AI agents with LangGraph, MCP, RAG, SLM fine-tuning, vLLM serving and zero-trust LLM security.',
    robots: INDEX,
    public: true,
    breadcrumb: 'Generative AI Programs',
    // Agentic AI & Karnataka production angle; "Generative AI, LLM & RAG course" belongs to /courses/generative-ai-agents.
    primaryKeyword: 'Agentic AI courses in Mysore',
  },
  {
    path: MASTERCLASS_META.path,
    title: MASTERCLASS_META.seoTitle,
    description: MASTERCLASS_META.seoDescription,
    robots: INDEX,
    public: true,
    breadcrumb: MASTERCLASS_META.shortName,
    primaryKeyword: 'Weekend AI masterclass in Mysore',
  },
  {
    path: '/aiimpact',
    title: 'AI Job Market & Careers in Mysore & India | TOPq Academy',
    description:
      'Research from WEF, McKinsey and Indian hiring reports on how AI, Generative AI and AI agents are creating tech careers for learners in Mysore and India.',
    robots: INDEX,
    public: true,
    breadcrumb: 'AI Impact',
    primaryKeyword: 'AI job market and careers in Mysore and India',
  },
  {
    path: '/placementdesk',
    title: 'AI Placement & Internship Support in Mysore | TOPq Academy',
    description:
      'Career support, AI internship opportunities and placement assistance in Mysore & online: mock interviews, GitHub reviews and 500+ hiring partner referrals.',
    robots: INDEX,
    public: true,
    breadcrumb: 'Placement Desk',
    primaryKeyword: 'AI internship opportunities in Mysore',
  },
  {
    path: ABOUT.path,
    title: ABOUT.seoTitle,
    description: ABOUT.seoDescription,
    robots: INDEX,
    public: true,
    breadcrumb: ABOUT.shortName,
    page: 'about',
    primaryKeyword: 'about TOPq Academy',
  },
  {
    path: CONTACT.path,
    title: CONTACT.seoTitle,
    description: CONTACT.seoDescription,
    robots: INDEX,
    public: true,
    breadcrumb: CONTACT.shortName,
    page: 'contact',
    primaryKeyword: 'TOPq Academy Mysore contact',
  },
  // Courses hub: public once any course page is published.
  {
    path: COURSES_HUB.path,
    title: COURSES_HUB.seoTitle,
    description: COURSES_HUB.seoDescription,
    robots: COURSES.some((c) => c.published) ? INDEX : NOINDEX,
    public: COURSES.some((c) => c.published),
    breadcrumb: COURSES_HUB.shortName,
    page: 'coursesHub',
    primaryKeyword: 'AI and data science courses in Mysore',
  },
  // Drafts until the academy supplies fees / trainer profiles (src/data/sitePages.ts).
  {
    path: ADMISSIONS.path,
    title: ADMISSIONS.seoTitle,
    description: ADMISSIONS.seoDescription,
    robots: ADMISSIONS.published ? INDEX : NOINDEX,
    public: ADMISSIONS.published,
    draft: !ADMISSIONS.published,
    breadcrumb: ADMISSIONS.shortName,
    primaryKeyword: 'TOPq Academy fees',
  },
  {
    path: TRAINERS_PAGE.path,
    title: TRAINERS_PAGE.seoTitle,
    description: TRAINERS_PAGE.seoDescription,
    robots: TRAINERS_PAGE.published ? INDEX : NOINDEX,
    public: TRAINERS_PAGE.published,
    draft: !TRAINERS_PAGE.published,
    breadcrumb: TRAINERS_PAGE.shortName,
    primaryKeyword: 'AI trainers in Mysore',
  },
  {
    path: '/login',
    title: 'Log In | TOPq Academy',
    description: 'Sign in to your TOPq Academy account to access course syllabus, labs and cohort updates.',
    robots: NOINDEX,
    public: false,
  },
  {
    path: '/register',
    title: 'Create Account | TOPq Academy',
    description: 'Create a TOPq Academy student account to access curricula and lab projects.',
    robots: NOINDEX,
    public: false,
  },
  {
    path: '/dashboard',
    title: 'Student Dashboard | TOPq Academy',
    description: 'Your TOPq Academy student dashboard.',
    robots: NOINDEX,
    public: false,
  },
  {
    path: '/admin',
    title: 'Admin Console | TOPq Academy',
    description: 'TOPq Academy admin console.',
    robots: NOINDEX,
    public: false,
  },
  // Course landing pages: indexed and in the sitemap only once published.
  ...COURSES.map((c) => ({
    path: coursePath(c),
    title: c.seoTitle,
    description: c.seoDescription,
    robots: c.published ? INDEX : NOINDEX,
    public: c.published,
    draft: !c.published,
    breadcrumb: c.shortName,
    course: c.slug,
    primaryKeyword: c.targets[0],
    ogImage: c.ogImage,
  })),
  // Privacy Policy / Terms: indexed and in the sitemap only once reviewed and published.
  ...LEGAL_PAGES.map((p) => ({
    path: p.path,
    title: p.seoTitle,
    description: p.seoDescription,
    robots: p.published ? INDEX : NOINDEX,
    public: p.published,
    draft: !p.published,
    breadcrumb: p.shortName,
    lastmod: legalLastModified(p),
  })),
  // Blog index, category pages and posts come from the database: see blogRoutes.ts.
];

/** Legacy paths that the app still renders; their canonical is the target. */
export const ALIASES: Record<string, string> = {
  '/tracks': '/genai',
  '/curriculum': '/genai',
  '/placement': '/placementdesk',
};

export const NOT_FOUND: RouteSeo = {
  path: '',
  title: 'Page Not Found | TOPq Academy',
  description: ROUTES[0].description,
  robots: 'noindex, follow',
  public: false,
};

/**
 * Routes built from data at run time (blog index, categories, posts). The
 * prerender script registers them from the database at build time; the
 * browser registers them as blog data arrives (src/lib/blogStore.ts).
 */
const dynamicRoutes = new Map<string, RouteSeo>();

/** Add or replace data-driven routes. */
export function registerRoutes(routes: RouteSeo[]) {
  for (const r of routes) dynamicRoutes.set(r.path, r);
}

/** Static routes followed by the data-driven ones. */
export const allRoutes = (): RouteSeo[] => [...ROUTES, ...dynamicRoutes.values()];

const normalize = (rawPath: string) => {
  let path = rawPath.toLowerCase();
  while (path.length > 1 && path.endsWith('/')) path = path.slice(0, -1);
  if (!path) path = '/';
  if (path.startsWith('/admin')) path = '/admin';
  return ALIASES[path] ?? path;
};

/** Is this path's metadata known yet? (blog paths wait for their data) */
export const isKnownRoute = (rawPath: string) => {
  const path = normalize(rawPath);
  return ROUTES.some((r) => r.path === path) || dynamicRoutes.has(path);
};

/** Metadata for a (normalized, lowercase) app path. */
export function resolveSeo(rawPath: string): RouteSeo {
  const path = normalize(rawPath);
  return ROUTES.find((r) => r.path === path) ?? dynamicRoutes.get(path) ?? NOT_FOUND;
}

/** Site URL for a path; absolute URLs (e.g. uploaded images) pass through. */
export const absoluteUrl = (path: string) => (/^https?:\/\//.test(path) ? path : path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`);

export interface Crumb {
  name: string;
  path: string;
}

/**
 * Breadcrumb trail for a page: Home > (Courses | Blog [> Category]) > page. One source for the
 * visible breadcrumbs (components/Breadcrumbs.tsx), the prerendered HTML and the
 * BreadcrumbList JSON-LD, so the three always agree. Empty for the homepage and
 * for pages without a canonical path (404).
 */
export function breadcrumbTrail(route: RouteSeo): Crumb[] {
  if (!route.path || route.path === '/') return [];
  const trail: Crumb[] = [{ name: 'Home', path: '/' }];
  if (route.post || route.blogCategoryPage) trail.push({ name: BLOG_INDEX.shortName, path: BLOG_INDEX.path });
  if (route.post && route.blogCategory) trail.push(route.blogCategory);
  if (route.course) trail.push({ name: COURSES_HUB.shortName, path: COURSES_HUB.path });
  trail.push({ name: route.breadcrumb ?? route.title, path: route.path });
  return trail;
}
