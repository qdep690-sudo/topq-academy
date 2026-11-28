/**
 * TopQ Academy - SEO route registry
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
import { BLOG_INDEX, BLOG_POSTS, blogPath, publishedPosts } from '../data/blog.ts';
import type { OgImage } from '../data/ogImage.ts';
import { ABOUT, ADMISSIONS, CONTACT, COURSES_HUB, TRAINERS_PAGE } from '../data/sitePages.ts';

export const SITE_URL = 'https://topqacademy.com';
export const SITE_NAME = 'TopQ Academy';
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
  /** Set for blog posts (slug in src/data/blog.ts). */
  post?: string;
  /** Blog index page. */
  blogIndex?: boolean;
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

/** Latest ISO date of a list (ISO dates sort as strings). */
const latest = (dates: string[]) => (dates.length ? [...dates].sort().at(-1) : undefined);

export const ROUTES: RouteSeo[] = [
  {
    path: '/',
    // Brand + institute. "Courses in Mysore" belongs to /courses (no two pages on one query).
    title: 'TopQ Academy | AI & Data Science Training Institute, Mysuru',
    description:
      'TopQ Academy is an AI and data science training institute in Mysuru (Mysore), teaching Generative AI, AI & ML engineering and data science online and on campus.',
    robots: INDEX,
    public: true,
    primaryKeyword: 'AI training institute in Mysuru',
  },
  {
    path: '/genai',
    title: 'Generative AI & Multi-Agent Engineering | TopQ Academy',
    description:
      'Production Generative AI training: LangGraph agents, Model Context Protocol, fine-tuning small models, vLLM serving and LLM security. Online or in Mysore.',
    robots: INDEX,
    public: true,
    breadcrumb: 'Generative AI Programs',
    // Advanced/production angle; "Generative AI course in Mysuru" belongs to /courses/generative-ai-agents.
    primaryKeyword: 'Generative AI and multi-agent engineering training',
  },
  {
    path: '/aiimpact',
    title: 'How AI Is Reshaping Tech Jobs | TopQ Academy',
    description:
      'Sourced research from the World Economic Forum, McKinsey and Indian job-market reports on how AI is changing tech jobs and the skills employers want.',
    robots: INDEX,
    public: true,
    breadcrumb: 'AI Impact',
    primaryKeyword: 'AI impact on tech jobs',
  },
  {
    path: '/placementdesk',
    title: 'Placement Assistance for AI & Data Careers | TopQ Academy',
    description:
      'Placement assistance at TopQ Academy, Mysore: technical mock interviews, resume and GitHub reviews, and interview rounds with hiring partners.',
    robots: INDEX,
    public: true,
    breadcrumb: 'Placement Desk',
    primaryKeyword: 'placement assistance for AI and data science courses',
  },
  {
    path: ABOUT.path,
    title: ABOUT.seoTitle,
    description: ABOUT.seoDescription,
    robots: INDEX,
    public: true,
    breadcrumb: ABOUT.shortName,
    page: 'about',
    primaryKeyword: 'about TopQ Academy',
  },
  {
    path: CONTACT.path,
    title: CONTACT.seoTitle,
    description: CONTACT.seoDescription,
    robots: INDEX,
    public: true,
    breadcrumb: CONTACT.shortName,
    page: 'contact',
    primaryKeyword: 'TopQ Academy Mysore contact',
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
    primaryKeyword: 'TopQ Academy fees',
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
    title: 'Log In | TopQ Academy',
    description: 'Sign in to your TopQ Academy account to access course syllabus, labs and cohort updates.',
    robots: NOINDEX,
    public: false,
  },
  {
    path: '/register',
    title: 'Create Account | TopQ Academy',
    description: 'Create a TopQ Academy student account to access curricula and lab projects.',
    robots: NOINDEX,
    public: false,
  },
  {
    path: '/dashboard',
    title: 'Student Dashboard | TopQ Academy',
    description: 'Your TopQ Academy student dashboard.',
    robots: NOINDEX,
    public: false,
  },
  {
    path: '/admin',
    title: 'Admin Console | TopQ Academy',
    description: 'TopQ Academy admin console.',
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
  // Blog: index is public once any post is published; each post once published.
  {
    path: BLOG_INDEX.path,
    title: BLOG_INDEX.seoTitle,
    description: BLOG_INDEX.seoDescription,
    robots: BLOG_POSTS.some((p) => p.published) ? INDEX : NOINDEX,
    public: BLOG_POSTS.some((p) => p.published),
    breadcrumb: BLOG_INDEX.shortName,
    blogIndex: true,
    primaryKeyword: 'AI and data science career guides',
    // the index lists the posts, so it changes whenever a published post does
    lastmod: latest(publishedPosts().map((p) => p.dateModified)),
  },
  ...BLOG_POSTS.map((p) => ({
    path: blogPath(p),
    title: p.seoTitle,
    description: p.seoDescription,
    robots: p.published ? INDEX : NOINDEX,
    public: p.published,
    draft: !p.published,
    breadcrumb: p.shortName,
    post: p.slug,
    primaryKeyword: p.primaryKeyword,
    lastmod: p.dateModified,
    article: { publishedTime: p.datePublished, modifiedTime: p.dateModified, section: p.category },
    ogImage: p.ogImage,
  })),
];

/** Legacy paths that the app still renders; their canonical is the target. */
export const ALIASES: Record<string, string> = {
  '/tracks': '/genai',
  '/curriculum': '/genai',
  '/placement': '/placementdesk',
};

export const NOT_FOUND: RouteSeo = {
  path: '',
  title: 'Page Not Found | TopQ Academy',
  description: ROUTES[0].description,
  robots: 'noindex, follow',
  public: false,
};

/** Metadata for a (normalized, lowercase) app path. */
export function resolveSeo(rawPath: string): RouteSeo {
  let path = rawPath.toLowerCase();
  while (path.length > 1 && path.endsWith('/')) path = path.slice(0, -1);
  if (!path) path = '/';
  if (path.startsWith('/admin')) path = '/admin';
  path = ALIASES[path] ?? path;
  return ROUTES.find((r) => r.path === path) ?? NOT_FOUND;
}

export const absoluteUrl = (path: string) => (path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`);

export interface Crumb {
  name: string;
  path: string;
}

/**
 * Breadcrumb trail for a page: Home > (Courses | Blog) > page. One source for the
 * visible breadcrumbs (components/Breadcrumbs.tsx), the prerendered HTML and the
 * BreadcrumbList JSON-LD, so the three always agree. Empty for the homepage and
 * for pages without a canonical path (404).
 */
export function breadcrumbTrail(route: RouteSeo): Crumb[] {
  if (!route.path || route.path === '/') return [];
  const trail: Crumb[] = [{ name: 'Home', path: '/' }];
  if (route.post) trail.push({ name: BLOG_INDEX.shortName, path: BLOG_INDEX.path });
  if (route.course) trail.push({ name: COURSES_HUB.shortName, path: COURSES_HUB.path });
  trail.push({ name: route.breadcrumb ?? route.title, path: route.path });
  return trail;
}
