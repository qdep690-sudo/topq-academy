/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - blog types, configuration and helpers.
 *
 * Posts are Markdown files in content/blog (categories in
 * content/blog/_categories.json), read by scripts/blog-source.ts at build
 * time. Nothing here holds article content. Plain data (no JSX/React) so the
 * build-time prerender script can import it too.
 *
 * CONTENT RULES
 *  - Educational, evergreen articles. No placement percentages, salary
 *    figures, hiring-partner counts or accreditation claims in posts.
 *  - Each post has one primary keyword; no two posts target the same one.
 *  - The publication date is set once; "Last updated" (content_updated_at)
 *    moves only when the title, excerpt or body actually changes.
 */

import type { OgImage } from './ogImage.ts';

export interface BlogCategory {
  slug: string;
  name: string;
  description: string;
  seoTitle: string | null;
  seoDescription: string | null;
  sortOrder: number;
}

/** What lists, cards and search need (no body). */
export interface BlogSummary {
  slug: string;
  title: string;
  shortTitle: string | null;
  excerpt: string;
  category: string | null;
  tags: string[];
  /** ISO timestamps. */
  publishedAt: string;
  modifiedAt: string;
  featuredImage: string | null;
  featuredImageAlt: string | null;
  authorName: string;
  relatedCourse: string | null;
  isFeatured: boolean;
  isTrending: boolean;
  wordCount: number;
  seoTitle: string | null;
  seoDescription: string | null;
}

export interface BlogPost extends BlogSummary {
  id?: string;
  status: 'draft' | 'published';
  content: string;
  primaryKeyword: string | null;
  secondaryKeywords: string[];
  authorRole: string | null;
  authorBio: string | null;
  authorUrl: string | null;
}

/** A blog_posts row as PostgREST returns it. */
export interface BlogPostRow {
  id?: string;
  slug: string;
  status: 'draft' | 'published';
  published_at: string | null;
  content_updated_at: string | null;
  title: string;
  short_title: string | null;
  excerpt: string;
  content?: string;
  category_slug: string | null;
  tags: string[] | null;
  seo_title?: string | null;
  seo_description?: string | null;
  primary_keyword?: string | null;
  secondary_keywords?: string[] | null;
  featured_image: string | null;
  featured_image_alt: string | null;
  author_name: string | null;
  author_role?: string | null;
  author_bio?: string | null;
  author_url?: string | null;
  related_course: string | null;
  is_featured: boolean | null;
  is_trending: boolean | null;
  word_count: number | null;
  created_at?: string;
  updated_at?: string;
}

export interface BlogCategoryRow {
  slug: string;
  name: string;
  description: string | null;
  seo_title: string | null;
  seo_description: string | null;
  sort_order: number | null;
}

export const ORG_AUTHOR = 'TopQ Academy';

export const BLOG_INDEX = {
  path: '/blog',
  titleLine1: 'AI Insights &',
  titleLine2: 'Career Guides',
  shortName: 'Blog',
  seoTitle: 'AI, Generative AI & Data Science Blog | TopQ Academy',
  seoDescription:
    'Guides from TopQ Academy, Mysuru: Generative AI, agentic AI, machine learning, data science, AI careers and internships, written for students and freshers.',
  intro:
    'Practical, no-hype guides on Generative AI, AI agents, machine learning and data careers: how the technology works, which skills matter and how to get started.',
};

/** Posts shown per "page" on the index before "Load more". */
export const PAGE_SIZE = 9;

export const blogPath = (slug: string) => `${BLOG_INDEX.path}/${slug}`;
export const categoryPath = (slug: string) => `${BLOG_INDEX.path}/category/${slug}`;
export const isBlogPath = (path: string) => path === BLOG_INDEX.path || path.startsWith(`${BLOG_INDEX.path}/`);
/** Slug of a /blog/<slug> path ('' for the index or a category page). */
export const slugFromPath = (path: string) => {
  const rest = path.slice(BLOG_INDEX.path.length + 1);
  return rest && !rest.includes('/') ? rest : '';
};
export const categoryFromPath = (path: string) => {
  const m = path.match(/^\/blog\/category\/([a-z0-9-]+)$/);
  return m ? m[1] : '';
};

const iso = (s: string | null | undefined) => (s ? new Date(s).toISOString() : '');

export function rowToSummary(r: BlogPostRow): BlogSummary {
  const publishedAt = iso(r.published_at) || iso(r.created_at) || new Date(0).toISOString();
  const updated = iso(r.content_updated_at);
  return {
    slug: r.slug,
    title: r.title,
    shortTitle: r.short_title || null,
    excerpt: r.excerpt ?? '',
    category: r.category_slug,
    tags: r.tags ?? [],
    publishedAt,
    // never earlier than the publication date
    modifiedAt: updated && updated > publishedAt ? updated : publishedAt,
    featuredImage: r.featured_image || null,
    featuredImageAlt: r.featured_image_alt || null,
    authorName: r.author_name || ORG_AUTHOR,
    relatedCourse: r.related_course || null,
    isFeatured: Boolean(r.is_featured),
    isTrending: Boolean(r.is_trending),
    wordCount: r.word_count ?? 0,
    seoTitle: r.seo_title || null,
    seoDescription: r.seo_description || null,
  };
}

export function rowToPost(r: BlogPostRow): BlogPost {
  return {
    ...rowToSummary(r),
    id: r.id,
    status: r.status,
    content: r.content ?? '',
    primaryKeyword: r.primary_keyword || null,
    secondaryKeywords: r.secondary_keywords ?? [],
    authorRole: r.author_role || null,
    authorBio: r.author_bio || null,
    authorUrl: r.author_url || null,
  };
}

export const toSummary = (p: BlogPost): BlogSummary => ({
  slug: p.slug,
  title: p.title,
  shortTitle: p.shortTitle,
  excerpt: p.excerpt,
  category: p.category,
  tags: p.tags,
  publishedAt: p.publishedAt,
  modifiedAt: p.modifiedAt,
  featuredImage: p.featuredImage,
  featuredImageAlt: p.featuredImageAlt,
  authorName: p.authorName,
  relatedCourse: p.relatedCourse,
  isFeatured: p.isFeatured,
  isTrending: p.isTrending,
  wordCount: p.wordCount,
  seoTitle: p.seoTitle,
  seoDescription: p.seoDescription,
});

export function rowToCategory(r: BlogCategoryRow): BlogCategory {
  return {
    slug: r.slug,
    name: r.name,
    description: r.description ?? '',
    seoTitle: r.seo_title || null,
    seoDescription: r.seo_description || null,
    sortOrder: r.sort_order ?? 100,
  };
}

/** Newest first. */
export const byNewest = (a: BlogSummary, b: BlogSummary) => b.publishedAt.localeCompare(a.publishedAt) || a.slug.localeCompare(b.slug);

export const isoDate = (s: string) => s.slice(0, 10);

/** e.g. "4 December 2026" (Indian English order). */
export const formatDate = (s: string) => {
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
};

/** Minutes at ~220 words per minute. */
export const readingTime = (words: number) => `${Math.max(1, Math.round(words / 220))} min read`;

/** Show "Updated" only for a real content change at least a day after publication. */
export const wasUpdated = (p: BlogSummary) => isoDate(p.modifiedAt) > isoDate(p.publishedAt);

export const categoryName = (cats: BlogCategory[], slug: string | null) => cats.find((c) => c.slug === slug)?.name ?? 'Guides';

/** Cover art style for posts without an image (components/BlogArt). */
export type BlogCluster = 'genai' | 'ml' | 'data' | 'careers' | 'projects';
const CLUSTERS: Record<string, BlogCluster> = {
  'generative-ai': 'genai',
  'agentic-ai': 'genai',
  'ai-careers': 'careers',
  'data-science': 'ml',
  'ai-courses': 'projects',
};
export const clusterFor = (category: string | null): BlogCluster => CLUSTERS[category ?? ''] ?? 'data';

/**
 * Up to `n` other posts, closest topic first: same category, shared tags,
 * same related course; newest breaks ties.
 */
export function relatedPosts(post: BlogSummary, all: BlogSummary[], n = 3): BlogSummary[] {
  const tags = new Set(post.tags.map((t) => t.toLowerCase()));
  const score = (p: BlogSummary) =>
    (p.category === post.category ? 4 : 0) +
    p.tags.filter((t) => tags.has(t.toLowerCase())).length * 2 +
    (post.relatedCourse && p.relatedCourse === post.relatedCourse ? 1 : 0);
  return all
    .filter((p) => p.slug !== post.slug)
    .map((p) => ({ p, s: score(p) }))
    .sort((a, b) => b.s - a.s || byNewest(a.p, b.p))
    .slice(0, n)
    .map((x) => x.p);
}

export const guidesForCourse = (courseSlug: string, all: BlogSummary[], n = 4) =>
  all.filter((p) => p.relatedCourse === courseSlug).sort(byNewest).slice(0, n);

/** SEO title / description with fallbacks. */
export const postSeoTitle = (p: BlogSummary) => p.seoTitle || `${p.title} | TopQ Academy`;
export const postSeoDescription = (p: BlogSummary) => p.seoDescription || p.excerpt;

/** Social preview image for a post (its featured image when it is a site file or https URL). */
export function postOgImage(p: BlogSummary): OgImage | undefined {
  if (!p.featuredImage) return undefined;
  return { src: p.featuredImage, width: 1200, height: 630, alt: p.featuredImageAlt || p.title };
}

/** Problems that fail the build (prerender) for a published post. */
export function blogPostProblems(p: BlogPost): string[] {
  const out: string[] = [];
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug)) out.push('slug must be lowercase words joined by hyphens');
  if (!p.title.trim()) out.push('title is empty');
  if (!p.excerpt.trim()) out.push('excerpt is empty');
  if (p.content.trim().split(/\s+/).length < 150) out.push('body is shorter than 150 words');
  // Ignore fenced code: a Python or shell comment at column 0 is not a heading.
  const prose = p.content.replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1[^\n]*$/gm, '');
  if (/^#\s/m.test(prose)) out.push('body contains a level-1 heading (# ...): the title is the only H1, use ## for sections');
  const desc = postSeoDescription(p);
  if (desc.length < 70 || desc.length > 170) out.push(`meta description is ${desc.length} characters (aim for 70–160)`);
  if (postSeoTitle(p).length > 70) out.push(`SEO title is ${postSeoTitle(p).length} characters (keep it under ~65)`);
  if (p.featuredImage && !p.featuredImageAlt?.trim()) out.push('featured image has no ALT text');
  if (!p.category) out.push('no category');
  if (Number.isNaN(Date.parse(p.publishedAt))) out.push('publication date is not a valid date');
  return out;
}
