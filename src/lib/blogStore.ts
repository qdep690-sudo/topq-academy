/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - blog data in the browser.
 *
 * Where the data comes from, fastest first:
 *   1. data embedded in the prerendered page (<script id="blog-data">), so a
 *      direct visit renders at once with no loading state or layout shift;
 *   2. the static JSON the build writes from content/blog (/blog-data/index.json
 *      and /blog-data/posts/<slug>.json), served from Vercel's CDN; on the dev
 *      server scripts/blogDevData.ts answers the same URLs.
 * Every load also registers the matching SEO routes (src/seo/blogRoutes.ts).
 */

import { useEffect, useSyncExternalStore } from 'react';
import { byNewest, type BlogCategory, type BlogPost, type BlogSummary } from '../data/blog';
import { blogRoutes, postRoute } from '../seo/blogRoutes';
import { registerRoutes } from '../seo/routes';

export const BLOG_DATA_ID = 'blog-data';

/** Shape of the embedded / static index data. */
export interface BlogIndexData {
  summaries: BlogSummary[];
  categories: BlogCategory[];
}
export interface EmbeddedBlogData extends Partial<BlogIndexData> {
  post?: BlogPost;
}

type Status = 'idle' | 'loading' | 'ready' | 'error';

const state = {
  summaries: null as BlogSummary[] | null,
  categories: null as BlogCategory[] | null,
  indexStatus: 'idle' as Status,
  posts: new Map<string, BlogPost>(),
  postStatus: new Map<string, Status | 'missing'>(),
  version: 0,
};
const listeners = new Set<() => void>();
const notify = () => {
  state.version++;
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const getVersion = () => state.version;

/** Blog JSON from the build (or the dev server); null when the file does not exist. */
async function staticJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(path, { headers: { Accept: 'application/json' } });
    if (!res.ok || !res.headers.get('content-type')?.includes('json')) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

function setIndex(data: BlogIndexData) {
  state.summaries = [...data.summaries].sort(byNewest);
  state.categories = data.categories;
  state.indexStatus = 'ready';
  registerRoutes(blogRoutes(state.summaries, state.categories));
  // posts loaded on their own before the index arrived get their category crumb now
  for (const p of state.posts.values()) registerRoutes([postRoute(p, state.categories, { author: authorOf(p) })]);
}

const authorOf = (p: BlogPost) =>
  p.authorName && p.authorName !== 'TopQ Academy'
    ? { name: p.authorName, ...(p.authorUrl ? { url: p.authorUrl } : {}), ...(p.authorRole ? { jobTitle: p.authorRole } : {}) }
    : null;

function setPost(p: BlogPost) {
  state.posts.set(p.slug, p);
  state.postStatus.set(p.slug, 'ready');
  registerRoutes([postRoute(p, state.categories ?? [], { author: authorOf(p) })]);
}

/** Read the data the prerendered page carries (once, before the first render). */
let hydrated = false;
export function hydrateBlogFromPage() {
  if (hydrated || typeof document === 'undefined') return;
  hydrated = true;
  const el = document.getElementById(BLOG_DATA_ID);
  if (!el?.textContent) return;
  try {
    const data = JSON.parse(el.textContent) as EmbeddedBlogData;
    if (data.summaries && data.categories) setIndex({ summaries: data.summaries, categories: data.categories });
    if (data.post) setPost(data.post);
  } catch {
    /* malformed: fall back to fetching */
  }
}

let indexPromise: Promise<void> | null = null;
export function loadBlogIndex(): Promise<void> {
  if (state.indexStatus === 'ready') return Promise.resolve();
  if (indexPromise) return indexPromise;
  state.indexStatus = 'loading';
  indexPromise = (async () => {
    try {
      const data = await staticJson<BlogIndexData>('/blog-data/index.json');
      if (!data) throw new Error('/blog-data/index.json is missing');
      setIndex(data);
    } catch (err) {
      console.warn('Blog index unavailable:', err);
      state.indexStatus = 'error';
      indexPromise = null; // allow a retry on the next visit
    }
    notify();
  })();
  return indexPromise;
}

const postPromises = new Map<string, Promise<void>>();
export function loadBlogPost(slug: string): Promise<void> {
  const st = state.postStatus.get(slug);
  if (st === 'ready' || st === 'missing') return Promise.resolve();
  const pending = postPromises.get(slug);
  if (pending) return pending;
  state.postStatus.set(slug, 'loading');
  const p = (async () => {
    try {
      const post = await staticJson<BlogPost>(`/blog-data/posts/${encodeURIComponent(slug)}.json`);
      if (post) setPost(post);
      else state.postStatus.set(slug, 'missing');
    } catch (err) {
      console.warn('Blog post unavailable:', err);
      state.postStatus.set(slug, 'error');
    } finally {
      postPromises.delete(slug);
    }
    notify();
  })();
  postPromises.set(slug, p);
  return p;
}

/** Published posts and categories; starts loading on first use. */
export function useBlogIndex() {
  useSyncExternalStore(subscribe, getVersion, getVersion);
  useEffect(() => {
    void loadBlogIndex();
  }, []);
  return { summaries: state.summaries, categories: state.categories, status: state.indexStatus };
}

/** One post (with body); also loads the index for related posts and categories. */
export function useBlogPost(slug: string) {
  useSyncExternalStore(subscribe, getVersion, getVersion);
  useEffect(() => {
    void loadBlogPost(slug);
    void loadBlogIndex();
  }, [slug]);
  return { post: state.posts.get(slug) ?? null, status: state.postStatus.get(slug) ?? 'loading' };
}

/** Synchronous peek (no loading), e.g. for the router's preload decision. */
export const peekBlog = () => ({ summaries: state.summaries, categories: state.categories });
