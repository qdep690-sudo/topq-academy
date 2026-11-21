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
import { LEGAL_PAGES } from '../data/legal.ts';
import { BLOG_INDEX, BLOG_POSTS, blogPath } from '../data/blog.ts';

export const SITE_URL = 'https://topqacademy.com';
export const SITE_NAME = 'TopQ Academy';
export const TAGLINE = 'Learn. Build. Innovate.';

export const INDEX = 'index, follow, max-image-preview:large';
export const NOINDEX = 'noindex, nofollow';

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
}

export const ROUTES: RouteSeo[] = [
  {
    path: '/',
    title: 'TopQ Academy | AI & Data Science Training, Mysore',
    description:
      'TopQ Academy in Mysore offers online and campus training in Generative AI & AI agents, AI & ML engineering, and data science & data engineering.',
    robots: INDEX,
    public: true,
  },
  {
    path: '/genai',
    title: 'Generative AI & Multi-Agent Engineering | TopQ Academy',
    description:
      'Production Generative AI training: LangGraph agents, Model Context Protocol, fine-tuning small models, vLLM serving and LLM security. Online or in Mysore.',
    robots: INDEX,
    public: true,
    breadcrumb: 'Generative AI Programs',
  },
  {
    path: '/aiimpact',
    title: 'How AI Is Reshaping Tech Jobs | TopQ Academy',
    description:
      'Research from the World Economic Forum, Stanford AI Index and McKinsey on how AI is changing tech jobs and the skills employers now look for.',
    robots: INDEX,
    public: true,
    breadcrumb: 'AI Impact',
  },
  {
    path: '/placementdesk',
    title: 'Placement Desk & Hiring Partners | TopQ Academy',
    description:
      'Career support at TopQ Academy: technical mock interviews, resume and GitHub reviews, and interview rounds with hiring partners. Online and in Mysore.',
    robots: INDEX,
    public: true,
    breadcrumb: 'Placement Desk',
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
    breadcrumb: c.shortName,
    course: c.slug,
  })),
  // Privacy Policy / Terms: indexed and in the sitemap only once reviewed and published.
  ...LEGAL_PAGES.map((p) => ({
    path: p.path,
    title: p.seoTitle,
    description: p.seoDescription,
    robots: p.published ? INDEX : NOINDEX,
    public: p.published,
    breadcrumb: p.shortName,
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
  },
  ...BLOG_POSTS.map((p) => ({
    path: blogPath(p),
    title: p.seoTitle,
    description: p.seoDescription,
    robots: p.published ? INDEX : NOINDEX,
    public: p.published,
    breadcrumb: p.shortName,
    post: p.slug,
  })),
];

/** Legacy paths that the app still renders; their canonical is the target. */
export const ALIASES: Record<string, string> = {
  '/tracks': '/genai',
  '/curriculum': '/genai',
  '/placement': '/placementdesk',
};

const NOT_FOUND: RouteSeo = {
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
