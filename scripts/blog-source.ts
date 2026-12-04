/**
 * TopQ Academy - blog data for the build and the dev server.
 *
 * The articles are Markdown files in content/blog (no database). The build
 * prerenders every published post; add, edit or remove a file and redeploy.
 *
 * content/blog/<slug>.md format:
 *   ---
 *   title: ...            (one "key: value" per line; lists as [a, b, c])
 *   ---
 *   Markdown body
 */

import fs from 'node:fs';
import path from 'node:path';
import {
  rowToCategory,
  rowToPost,
  type BlogCategory,
  type BlogCategoryRow,
  type BlogPost,
  type BlogPostRow,
} from '../src/data/blog.ts';
import { wordCount } from '../src/lib/markdown.ts';

export const CONTENT_DIR = path.resolve('content/blog');

/* ------------------------------------------------------- local content */

export interface LocalPost {
  file: string;
  meta: Record<string, string | string[] | boolean>;
  body: string;
}

const parseValue = (v: string): string | string[] | boolean => {
  const t = v.trim();
  if (t === 'true' || t === 'false') return t === 'true';
  if (t.length > 1 && t.startsWith('"') && t.endsWith('"')) return t.slice(1, -1);
  if (t.startsWith('[') && t.endsWith(']')) {
    const inner = t.slice(1, -1).trim();
    return inner ? inner.split(',').map((x) => x.trim()).filter(Boolean) : [];
  }
  return t;
};

export function parseContentFile(file: string): LocalPost {
  const raw = fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error(`${file}: missing --- front matter ---`);
  const meta: LocalPost['meta'] = {};
  for (const line of m[1].split('\n')) {
    if (!line.trim()) continue;
    const i = line.indexOf(':');
    if (i < 1) throw new Error(`${file}: bad front matter line "${line}"`);
    meta[line.slice(0, i).trim()] = parseValue(line.slice(i + 1));
  }
  return { file, meta, body: m[2].trim() + '\n' };
}

export const readLocalPosts = (): LocalPost[] =>
  fs
    .readdirSync(CONTENT_DIR)
    .filter((f) => f.endsWith('.md') && !f.startsWith('_') && f !== 'README.md')
    .sort()
    .map((f) => parseContentFile(path.join(CONTENT_DIR, f)));

export const readLocalCategories = (): BlogCategoryRow[] =>
  JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, '_categories.json'), 'utf8')) as BlogCategoryRow[];

const str = (v: unknown) => (typeof v === 'string' && v ? v : null);
const list = (v: unknown) => (Array.isArray(v) ? v : []);
const slugOf = (file: string) => path.basename(file, '.md');

/** Publication time of a local post: its date at 09:00 IST plus `publish_order` minutes. */
export function localPublishedAt(p: LocalPost): string {
  const day = str(p.meta.published_at);
  if (!day) throw new Error(`${p.file}: published_at is required`);
  const order = Number(str(p.meta.publish_order) ?? 0);
  const t = new Date(`${day}T09:00:00+05:30`).getTime() + order * 60_000;
  return new Date(t).toISOString();
}
export function localUpdatedAt(p: LocalPost): string {
  const day = str(p.meta.updated_at);
  return day ? new Date(`${day}T09:00:00+05:30`).toISOString() : localPublishedAt(p);
}

/** A local file as the database row it seeds. */
export function localToRow(p: LocalPost): BlogPostRow {
  const slug = slugOf(p.file);
  return {
    slug,
    status: p.meta.draft === true ? 'draft' : 'published',
    published_at: localPublishedAt(p),
    content_updated_at: localUpdatedAt(p),
    title: str(p.meta.title) ?? '',
    short_title: str(p.meta.short_title),
    excerpt: str(p.meta.excerpt) ?? '',
    content: p.body,
    category_slug: str(p.meta.category),
    tags: list(p.meta.tags),
    seo_title: str(p.meta.seo_title),
    seo_description: str(p.meta.seo_description),
    primary_keyword: str(p.meta.primary_keyword),
    secondary_keywords: list(p.meta.secondary_keywords),
    featured_image: str(p.meta.image) ?? `/blog/covers/${slug}.jpg`,
    featured_image_alt: str(p.meta.image_alt),
    author_name: str(p.meta.author) ?? 'TopQ Academy',
    related_course: str(p.meta.related_course),
    is_featured: p.meta.featured === true,
    is_trending: p.meta.trending === true,
    word_count: wordCount(p.body),
  };
}

/* ------------------------------------------------------------- build */

export interface BlogBuildData {
  posts: BlogPost[];
  categories: BlogCategory[];
}

/** Published posts (newest first) and all categories, read from content/blog. */
export function loadBlogData(now = new Date()): BlogBuildData {
  const iso = now.toISOString();
  const posts = readLocalPosts()
    .map(localToRow)
    // drafts and posts dated in the future are left out until a build after their time
    .filter((r) => r.status === 'published' && r.published_at! <= iso)
    .map(rowToPost)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  return { posts, categories: readLocalCategories().map(rowToCategory) };
}
