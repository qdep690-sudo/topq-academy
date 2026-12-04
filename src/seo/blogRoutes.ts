/**
 * TopQ Academy - SEO routes for the blog, built from its data.
 *
 * One function turns the published posts and categories into RouteSeo
 * entries (title, description, canonical, OG, breadcrumbs, structured data,
 * sitemap lastmod). The prerender script calls it with the posts fetched
 * from content/blog at build time; the browser calls it with the same data, so
 * the prerendered head and the client-side head always agree.
 * Plain data, no React.
 */

import {
  BLOG_INDEX,
  blogPath,
  byNewest,
  categoryName,
  categoryPath,
  isoDate,
  postOgImage,
  postSeoDescription,
  postSeoTitle,
  type BlogCategory,
  type BlogSummary,
  ORG_AUTHOR,
} from '../data/blog.ts';
import { DEFAULT_OG_IMAGE, INDEX, type BlogListItem, type RouteSeo } from './routes.ts';

const latest = (dates: string[]) => (dates.length ? [...dates].sort().at(-1) : undefined);

const listItem = (p: BlogSummary): BlogListItem => ({
  headline: p.title,
  path: blogPath(p.slug),
  datePublished: p.publishedAt,
  dateModified: p.modifiedAt,
});

/** Categories that have at least one published post (empty ones get no page). */
export const liveCategories = (cats: BlogCategory[], posts: BlogSummary[]) =>
  cats.filter((c) => posts.some((p) => p.category === c.slug)).sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));

export function postRoute(p: BlogSummary, cats: BlogCategory[], extra?: { author?: { name: string; url?: string; jobTitle?: string } | null }): RouteSeo {
  const cat = cats.find((c) => c.slug === p.category);
  const image = postOgImage(p) ?? DEFAULT_OG_IMAGE;
  return {
    path: blogPath(p.slug),
    title: postSeoTitle(p),
    description: postSeoDescription(p),
    robots: INDEX,
    public: true,
    breadcrumb: p.shortTitle || p.title,
    post: p.slug,
    blogCategory: cat ? { name: cat.name, path: categoryPath(cat.slug) } : undefined,
    lastmod: isoDate(p.modifiedAt),
    article: { publishedTime: p.publishedAt, modifiedTime: p.modifiedAt, section: categoryName(cats, p.category) },
    ogImage: postOgImage(p),
    blogPosting: {
      headline: p.title,
      description: postSeoDescription(p),
      image: image.src,
      datePublished: p.publishedAt,
      dateModified: p.modifiedAt,
      section: categoryName(cats, p.category),
      keywords: p.tags,
      wordCount: p.wordCount,
      author: extra?.author ?? (p.authorName && p.authorName !== ORG_AUTHOR ? { name: p.authorName } : null),
    },
  };
}

export function blogIndexRoute(posts: BlogSummary[]): RouteSeo {
  return {
    path: BLOG_INDEX.path,
    title: BLOG_INDEX.seoTitle,
    description: BLOG_INDEX.seoDescription,
    robots: INDEX,
    public: posts.length > 0,
    breadcrumb: BLOG_INDEX.shortName,
    blogIndex: true,
    primaryKeyword: 'AI and data science blog',
    // the index lists the posts, so it changes whenever a published post does
    lastmod: latest(posts.map((p) => isoDate(p.modifiedAt))),
    blogList: [...posts].sort(byNewest).map(listItem),
  };
}

export function categoryRoute(c: BlogCategory, posts: BlogSummary[]): RouteSeo {
  const listed = posts.filter((p) => p.category === c.slug).sort(byNewest);
  return {
    path: categoryPath(c.slug),
    title: c.seoTitle || `${c.name} | TopQ Academy Blog`,
    description: c.seoDescription || c.description || BLOG_INDEX.seoDescription,
    robots: INDEX,
    public: listed.length > 0,
    breadcrumb: c.name,
    blogCategoryPage: c.slug,
    lastmod: latest(listed.map((p) => isoDate(p.modifiedAt))),
    blogList: listed.map(listItem),
  };
}

/** Every blog route for a set of published posts. */
export function blogRoutes(posts: BlogSummary[], cats: BlogCategory[]): RouteSeo[] {
  return [blogIndexRoute(posts), ...liveCategories(cats, posts).map((c) => categoryRoute(c, posts)), ...posts.map((p) => postRoute(p, cats))];
}
