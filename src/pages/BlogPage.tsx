/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - blog: index (/blog), category pages (/blog/category/<slug>)
 * and posts (/blog/<slug>).
 *
 * Content comes from the Markdown files in content/blog, via the JSON the
 * build writes (src/lib/blogStore.ts). The prerendered HTML for these pages
 * is built from the same data in scripts/seo-pages.ts.
 *
 * Layout is editorial: a featured story beside a "Trending" rail, a card
 * grid with search, topic links and "Load more", and posts set in a serif
 * reading column with a sticky contents rail.
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Check, Clock, GraduationCap, Link2, Search, Sparkles, TrendingUp, X } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { Band } from '../components/Band';
import { BrandMark } from '../components/BrandLogo';
import { BlogArt } from '../components/BlogArt';
import { Reveal } from '../lib/anim';
import { Link, useRouter } from '../lib/router';
import { scrollToElement } from '../lib/smoothScroll';
import { renderMarkdown } from '../lib/markdown';
import { useBlogIndex, useBlogPost } from '../lib/blogStore';
import { applySeo } from '../seo/applySeo';
import { NOT_FOUND, resolveSeo } from '../seo/routes';
import { liveCategories } from '../seo/blogRoutes';
import {
  BLOG_INDEX,
  ORG_AUTHOR,
  PAGE_SIZE,
  blogPath,
  categoryName,
  categoryPath,
  clusterFor,
  formatDate,
  readingTime,
  relatedPosts,
  wasUpdated,
  type BlogCategory,
  type BlogPost,
  type BlogSummary,
} from '../data/blog';
import { COURSES, coursePath } from '../data/courses';
import { ACADEMY_SUMMARY } from '../data/contact';
import { NotFoundPage } from './NotFoundPage';
import './blog.css';

type OpenGuidance = (trackName?: string) => void;

/** Apply this page's metadata once its data is known (App skips blog paths until then). */
function useBlogSeo(ready: boolean, missing = false) {
  const { currentPath } = useRouter();
  useEffect(() => {
    if (missing) applySeo(NOT_FOUND);
    else if (ready) applySeo(resolveSeo(currentPath));
  }, [ready, missing, currentPath]);
}

/* ---------------------------------------------------------------- images */

/** Generated covers ship in two widths; uploaded images in one. */
const coverSrcSet = (src: string) =>
  /^\/blog\/covers\/[a-z0-9-]+\.jpg$/.test(src) ? `${src.replace(/\.jpg$/, '-640.jpg')} 640w, ${src} 1200w` : undefined;

const Cover: React.FC<{ post: BlogSummary; variant?: 'thumb' | 'cover'; eager?: boolean; sizes?: string; decorative?: boolean }> = ({
  post,
  variant = 'thumb',
  eager = false,
  sizes = '(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw',
  decorative = true,
}) =>
  post.featuredImage ? (
    <img
      src={post.featuredImage}
      srcSet={coverSrcSet(post.featuredImage)}
      sizes={sizes}
      alt={decorative ? '' : post.featuredImageAlt || ''}
      width={1200}
      height={630}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={eager ? 'high' : undefined}
      className="blog-img"
    />
  ) : (
    <BlogArt slug={post.slug} cluster={clusterFor(post.category)} variant={variant} />
  );

/* ----------------------------------------------------------------- cards */

const Meta: React.FC<{ post: BlogSummary }> = ({ post }) => (
  <div className="blog-meta">
    <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
    <span aria-hidden="true">·</span>
    <span className="inline-flex items-center gap-1">
      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
      {readingTime(post.wordCount)}
    </span>
  </div>
);

const PostCard: React.FC<{ post: BlogSummary; cats: BlogCategory[]; heading?: 'h2' | 'h3' }> = ({ post, cats, heading: H = 'h3' }) => (
  <li className="blog-card">
    <Link href={blogPath(post.slug)} className="blog-card-link group">
      <div className="blog-card-img">
        <Cover post={post} />
      </div>
      <div className="blog-card-body">
        <span className="blog-cat">{categoryName(cats, post.category)}</span>
        <H className="blog-card-title">{post.title}</H>
        <p className="blog-card-excerpt">{post.excerpt}</p>
        <Meta post={post} />
      </div>
    </Link>
  </li>
);

const FeaturedPost: React.FC<{ post: BlogSummary; cats: BlogCategory[] }> = ({ post, cats }) => (
  <Link href={blogPath(post.slug)} className="blog-featured group">
    <div className="blog-featured-art">
      <Cover post={post} variant="cover" eager sizes="(min-width: 1024px) 720px, 100vw" />
    </div>
    <div className="blog-featured-body">
      <span className="blog-chip">
        <Sparkles className="w-3 h-3" aria-hidden="true" /> Featured · {categoryName(cats, post.category)}
      </span>
      <h2 className="blog-featured-title">{post.title}</h2>
      <p className="blog-featured-excerpt">{post.excerpt}</p>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Meta post={post} />
        <span className="blog-feed-read">
          Read the article <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </div>
  </Link>
);

const TrendingList: React.FC<{ posts: BlogSummary[]; cats: BlogCategory[] }> = ({ posts, cats }) => (
  <aside aria-labelledby="trending-title" className="blog-trending">
    <h2 id="trending-title" className="blog-rail-title">
      <TrendingUp className="w-4 h-4" aria-hidden="true" /> Trending in AI
    </h2>
    <ol>
      {posts.map((p, i) => (
        <li key={p.slug}>
          <Link href={blogPath(p.slug)} className="blog-trending-item group">
            <span className="blog-trending-n" aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </span>
            <span className="min-w-0">
              <span className="blog-cat">{categoryName(cats, p.category)}</span>
              <span className="blog-trending-title">{p.title}</span>
            </span>
          </Link>
        </li>
      ))}
    </ol>
  </aside>
);

/** Topic links: real category pages (crawlable), with the current one marked. */
const TopicNav: React.FC<{ cats: BlogCategory[]; posts: BlogSummary[]; current?: string }> = ({ cats, posts, current }) => (
  <nav aria-label="Blog topics" className="blog-topics">
    <Link href={BLOG_INDEX.path} className={`blog-topic ${!current ? 'is-active' : ''}`} aria-current={!current ? 'page' : undefined}>
      All articles <span className="blog-topic-n">{posts.length}</span>
    </Link>
    {liveCategories(cats, posts).map((c) => (
      <Link
        key={c.slug}
        href={categoryPath(c.slug)}
        className={`blog-topic ${current === c.slug ? 'is-active' : ''}`}
        aria-current={current === c.slug ? 'page' : undefined}
      >
        {c.name} <span className="blog-topic-n">{posts.filter((p) => p.category === c.slug).length}</span>
      </Link>
    ))}
  </nav>
);

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');

/** Client-side search over titles, excerpts, tags and category names. */
function searchPosts(posts: BlogSummary[], cats: BlogCategory[], q: string) {
  const terms = norm(q).split(/\s+/).filter(Boolean);
  if (!terms.length) return posts;
  return posts
    .map((p) => {
      const title = norm(p.title);
      const hay = norm(`${p.title} ${p.excerpt} ${p.tags.join(' ')} ${categoryName(cats, p.category)}`);
      if (!terms.every((t) => hay.includes(t))) return null;
      return { p, s: terms.filter((t) => title.includes(t)).length };
    })
    .filter((x): x is { p: BlogSummary; s: number } => !!x)
    .sort((a, b) => b.s - a.s)
    .map((x) => x.p);
}

const SearchBox: React.FC<{ value: string; onChange: (v: string) => void }> = ({ value, onChange }) => (
  <div className="blog-search" role="search">
    <Search className="w-4 h-4 text-ink-faint shrink-0" aria-hidden="true" />
    <label htmlFor="blog-q" className="sr-only">
      Search articles
    </label>
    <input
      id="blog-q"
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Search articles: RAG, internships, Python…"
      autoComplete="off"
      enterKeyHint="search"
    />
    {value && (
      <button type="button" onClick={() => onChange('')} aria-label="Clear search" className="text-ink-faint hover:text-ink">
        <X className="w-4 h-4" />
      </button>
    )}
  </div>
);

/** Grid with "Load more" (all posts stay linked from the sitemap and category pages). */
const PostGrid: React.FC<{ posts: BlogSummary[]; cats: BlogCategory[]; heading?: 'h2' | 'h3'; resetKey?: string }> = ({
  posts,
  cats,
  heading,
  resetKey,
}) => {
  const [shown, setShown] = useState(PAGE_SIZE);
  useEffect(() => setShown(PAGE_SIZE), [resetKey]);
  return (
    <>
      <ul className="blog-grid">
        {posts.slice(0, shown).map((p) => (
          <PostCard key={p.slug} post={p} cats={cats} heading={heading} />
        ))}
      </ul>
      {posts.length > shown && (
        <div className="mt-10 flex flex-col items-center gap-2">
          <button type="button" onClick={() => setShown((n) => n + PAGE_SIZE)} className="btn btn-ghost surface-raised !border-0">
            Load more articles <ArrowRight className="w-4 h-4 rotate-90" />
          </button>
          <p className="text-xs text-ink-faint">
            Showing {shown} of {posts.length}
          </p>
        </div>
      )}
    </>
  );
};

/** Course enquiry call to action (opens the existing guidance dialog). */
const EnquiryCta: React.FC<{ onOpenGuidance: OpenGuidance; track?: string; title?: string; text?: string }> = ({
  onOpenGuidance,
  track,
  title = 'Turn reading into skills',
  text = 'Learn Generative AI, AI & ML engineering or data science with hands-on projects, online or at our Mysuru campus. Talk to a counsellor about which pathway fits you.',
}) => (
  <section aria-label="Course enquiry" className="blog-cta">
    <div className="blog-cta-glow" aria-hidden="true" />
    <div className="relative grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
      <div>
        <div className="eyebrow">TopQ Academy · Learn. Build. Innovate.</div>
        <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-ink leading-tight">{title}</p>
        <p className="mt-2 text-ink-muted leading-relaxed max-w-2xl">{text}</p>
      </div>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => onOpenGuidance(track)} className="btn btn-accent">
          <GraduationCap className="w-4 h-4" />
          <span>Talk to a counsellor</span>
        </button>
        <Link href="/courses" className="btn btn-ghost surface-raised !border-0">
          Compare courses <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  </section>
);

const Skeleton: React.FC = () => (
  <div className="blog-skeleton" aria-busy="true" aria-label="Loading articles">
    {Array.from({ length: 6 }, (_, i) => (
      <div key={i} className="blog-skeleton-card" />
    ))}
  </div>
);

const LoadError: React.FC = () => (
  <div className="py-16 text-center">
    <p className="text-ink">The articles could not be loaded right now.</p>
    <button type="button" className="btn btn-ghost surface-raised !border-0 mt-4" onClick={() => window.location.reload()}>
      Try again
    </button>
  </div>
);

/* ------------------------------------------------------------ blog index */

export const BlogIndexPage: React.FC<{ onOpenGuidance: OpenGuidance }> = ({ onOpenGuidance }) => {
  const { summaries, categories, status } = useBlogIndex();
  const ready = !!summaries && !!categories;
  useBlogSeo(ready);
  const [q, setQ] = useState('');
  const posts = summaries ?? [];
  const cats = categories ?? [];

  const featured = posts.find((p) => p.isFeatured) ?? posts[0];
  const trending = posts.filter((p) => p.isTrending && p.slug !== featured?.slug).slice(0, 5);
  const rest = posts.filter((p) => p.slug !== featured?.slug);
  const results = useMemo(() => (q.trim() ? searchPosts(posts, cats, q) : null), [posts, cats, q]);

  return (
    <div className="text-left pb-10">
      <PageHero
        kicker="TopQ Academy · Blog"
        kickerIcon={BookOpen}
        titleLine1={BLOG_INDEX.titleLine1}
        titleLine2={BLOG_INDEX.titleLine2}
        description={BLOG_INDEX.intro}
      />
      <Band>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          {!ready ? (
            status === 'error' ? <LoadError /> : <Skeleton />
          ) : (
            <>
              <div className="blog-toolbar">
                <TopicNav cats={cats} posts={posts} />
                <SearchBox value={q} onChange={setQ} />
              </div>

              {results ? (
                <section aria-labelledby="results-title" className="mt-8">
                  <h2 id="results-title" className="blog-section-title" aria-live="polite">
                    {results.length ? `${results.length} article${results.length === 1 ? '' : 's'} for “${q.trim()}”` : `No articles match “${q.trim()}”`}
                  </h2>
                  {results.length > 0 && <PostGrid posts={results} cats={cats} resetKey={q} />}
                </section>
              ) : (
                <>
                  <Reveal className={`blog-top ${trending.length ? 'has-rail' : ''}`}>
                    {featured && <FeaturedPost post={featured} cats={cats} />}
                    {trending.length > 0 && <TrendingList posts={trending} cats={cats} />}
                  </Reveal>

                  <section aria-labelledby="latest-title" className="mt-14">
                    <h2 id="latest-title" className="blog-section-title">
                      Latest articles
                    </h2>
                    <PostGrid posts={rest} cats={cats} />
                  </section>

                  <section aria-labelledby="topics-title" className="mt-16">
                    <h2 id="topics-title" className="blog-section-title">
                      Explore by topic
                    </h2>
                    <ul className="blog-topic-cards">
                      {liveCategories(cats, posts).map((c) => (
                        <li key={c.slug}>
                          <Link href={categoryPath(c.slug)} className="blog-topic-card group">
                            <span className="font-display text-lg font-bold text-ink group-hover:text-accent transition-colors">{c.name}</span>
                            <span className="text-sm text-ink-muted leading-relaxed">{c.description}</span>
                            <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
                              {posts.filter((p) => p.category === c.slug).length} articles <ArrowRight className="w-4 h-4" />
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </section>
                </>
              )}

              <div className="mt-16">
                <EnquiryCta onOpenGuidance={onOpenGuidance} />
              </div>
            </>
          )}
        </div>
      </Band>
    </div>
  );
};

/* --------------------------------------------------------- category page */

export const BlogCategoryPage: React.FC<{ slug: string; onOpenGuidance: OpenGuidance }> = ({ slug, onOpenGuidance }) => {
  const { summaries, categories, status } = useBlogIndex();
  const ready = !!summaries && !!categories;
  const cat = categories?.find((c) => c.slug === slug);
  const posts = (summaries ?? []).filter((p) => p.category === slug);
  const missing = ready && (!cat || posts.length === 0);
  useBlogSeo(ready && !missing, missing);
  const [q, setQ] = useState('');
  const results = useMemo(() => searchPosts(posts, categories ?? [], q), [posts, categories, q]);

  if (missing) return <NotFoundPage />;

  return (
    <div className="text-left pb-10">
      <PageHero
        kicker="TopQ Academy Blog · Topic"
        kickerIcon={BookOpen}
        titleLine1={cat?.name ?? ' '}
        titleLine2="Articles & Guides"
        description={cat?.description ?? BLOG_INDEX.intro}
      />
      <Band>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          {!ready ? (
            status === 'error' ? <LoadError /> : <Skeleton />
          ) : (
            <>
              <div className="blog-toolbar">
                <TopicNav cats={categories!} posts={summaries!} current={slug} />
                <SearchBox value={q} onChange={setQ} />
              </div>
              <h2 className="sr-only">Articles in {cat!.name}</h2>
              {results.length ? (
                <div className="mt-8">
                  <PostGrid posts={results} cats={categories!} resetKey={q} />
                </div>
              ) : (
                <p className="mt-10 text-ink-muted">No articles match “{q.trim()}”.</p>
              )}
              <div className="mt-16">
                <EnquiryCta onOpenGuidance={onOpenGuidance} />
              </div>
            </>
          )}
        </div>
      </Band>
    </div>
  );
};

/* ------------------------------------------------------------- post page */

/** Copies the post's address; shows a tick for a moment. */
const CopyLink: React.FC = () => {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setDone(true);
      window.setTimeout(() => setDone(false), 1800);
    } catch {
      /* clipboard unavailable: nothing to do */
    }
  };
  return (
    <button type="button" onClick={copy} className="blog-icon-btn" aria-label={done ? 'Link copied' : 'Copy link to this article'}>
      {done ? <Check className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
      <span className="hidden sm:inline">{done ? 'Copied' : 'Copy link'}</span>
    </button>
  );
};

const ShareLinks: React.FC<{ title: string; path: string }> = ({ title, path }) => {
  const url = `https://topqacademy.com${path}`;
  return (
    <div className="flex items-center gap-1">
      <a
        className="blog-icon-btn"
        href={`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on WhatsApp"
      >
        <span className="hidden sm:inline">WhatsApp</span>
        <span className="sm:hidden">WA</span>
      </a>
      <a
        className="blog-icon-btn"
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on LinkedIn"
      >
        <span className="hidden sm:inline">LinkedIn</span>
        <span className="sm:hidden">in</span>
      </a>
      <CopyLink />
    </div>
  );
};

/** Sticky contents rail (wide screens): highlights the section being read, fills as you scroll. */
const Contents: React.FC<{ items: { id: string; text: string }[]; articleRef: React.RefObject<HTMLElement | null> }> = ({ items, articleRef }) => {
  const [active, setActive] = useState(0);
  const railRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const ids = items.map((i) => i.id);
    const els = ids.map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(ids.indexOf(e.target.id));
        });
      },
      { rootMargin: '-20% 0px -70% 0px' }
    );
    els.forEach((el) => io.observe(el));

    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const a = articleRef.current;
        const rail = railRef.current;
        if (!a || !rail) return;
        const r = a.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (window.innerHeight * 0.3 - r.top) / Math.max(1, r.height - window.innerHeight * 0.4)));
        rail.style.setProperty('--blog-progress', p.toFixed(3));
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, [items, articleRef]);

  return (
    <nav ref={railRef} aria-label="On this page" className="blog-toc">
      <div className="blog-toc-title">On this page</div>
      <ol>
        {items.map((h, i) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              className={i === active ? 'is-active' : undefined}
              onClick={(e) => {
                const el = document.getElementById(h.id);
                if (!el) return;
                e.preventDefault();
                scrollToElement(el);
              }}
            >
              {h.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
};

/** Author line and box: the academy by default, a named author when the admin sets one. */
const isOrgAuthor = (p: BlogPost) => !p.authorName || p.authorName === ORG_AUTHOR;

const AuthorBox: React.FC<{ post: BlogPost }> = ({ post }) => (
  <aside aria-label="About the author" className="blog-author">
    {isOrgAuthor(post) ? (
      <BrandMark size={44} className="shrink-0 rounded-full" />
    ) : (
      <span className="blog-author-initial" aria-hidden="true">
        {post.authorName.slice(0, 1)}
      </span>
    )}
    <div className="min-w-0">
      <p className="text-xs font-mono uppercase tracking-[0.16em] text-ink-faint">Written by</p>
      <p className="mt-1 font-display text-lg font-bold text-ink">
        {post.authorUrl ? (
          <a href={post.authorUrl} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
            {post.authorName}
          </a>
        ) : (
          post.authorName
        )}
        {post.authorRole && <span className="ml-2 text-sm font-sans font-medium text-ink-muted">{post.authorRole}</span>}
      </p>
      <p className="mt-1 text-sm text-ink-muted leading-relaxed">{post.authorBio || (isOrgAuthor(post) ? ACADEMY_SUMMARY : '')}</p>
    </div>
  </aside>
);

/** The article itself; also used by the admin preview (draft data, no routing). */
export const BlogArticle: React.FC<{
  post: BlogPost;
  categories: BlogCategory[];
  onOpenGuidance?: OpenGuidance;
  preview?: boolean;
}> = ({ post, categories, onOpenGuidance, preview = false }) => {
  const { navigate } = useRouter();
  const articleRef = useRef<HTMLDivElement | null>(null);
  const md = useMemo(() => renderMarkdown(post.content), [post.content]);
  const toc = useMemo(() => md.headings.filter((h) => h.level === 2), [md]);
  const course = COURSES.find((c) => c.slug === post.relatedCourse && c.published);
  const cat = categories.find((c) => c.slug === post.category);

  // Site links inside the article body use the app router (no full reload)
  const onBodyClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const a = (e.target as HTMLElement).closest('a');
    const href = a?.getAttribute('href');
    if (!a || !href || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (href.startsWith('#')) {
      const el = document.getElementById(decodeURIComponent(href.slice(1)));
      if (el) {
        e.preventDefault();
        scrollToElement(el);
      }
      return;
    }
    if (href.startsWith('/') && !href.startsWith('//') && !preview) {
      e.preventDefault();
      navigate(href);
    }
  };

  return (
    <article>
      <header className="max-w-[46rem] mx-auto px-4 sm:px-6 pt-10 sm:pt-16 relative">
        <div className="absolute -inset-8 heading-scrim blur-2xl -z-10 pointer-events-none rounded-[3rem]" />
        <Reveal y={16}>
          {!preview && <Breadcrumbs />}
          {cat && (
            <div className="mt-6">
              {preview ? (
                <span className="blog-chip">{cat.name}</span>
              ) : (
                <Link href={categoryPath(cat.slug)} className="blog-chip hover:opacity-80">
                  {cat.name}
                </Link>
              )}
            </div>
          )}
          <h1 className="blog-title">{post.title}</h1>
          <p className="blog-subtitle">{post.excerpt}</p>
          <div className="blog-byline-bar">
            <div className="blog-byline blog-byline--md">
              {isOrgAuthor(post) ? (
                <BrandMark size={40} className="shrink-0 rounded-full" />
              ) : (
                <span className="blog-author-initial !w-10 !h-10 !text-base" aria-hidden="true">
                  {post.authorName.slice(0, 1)}
                </span>
              )}
              <div className="min-w-0">
                <div className="blog-byline-name">{post.authorName}</div>
                <div className="blog-byline-date">
                  <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
                  {wasUpdated(post) && (
                    <>
                      {' · Updated '}
                      <time dateTime={post.modifiedAt}>{formatDate(post.modifiedAt)}</time>
                    </>
                  )}
                  {' · '}
                  {readingTime(post.wordCount)}
                </div>
              </div>
            </div>
            {!preview && <ShareLinks title={post.title} path={blogPath(post.slug)} />}
          </div>
        </Reveal>
      </header>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 mt-8 sm:mt-10 mb-10 sm:mb-14">
        <figure className="blog-cover">
          <Cover post={post} variant="cover" eager decorative={false} sizes="(min-width: 1024px) 1024px, 100vw" />
        </figure>
      </div>

      <Band>
        <div className="blog-layout px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
          <aside className="blog-layout-rail hidden xl:block">{toc.length > 2 && <Contents items={toc} articleRef={articleRef} />}</aside>

          <div ref={articleRef} className="blog-prose min-w-0">
            <div className="blog-md" onClick={onBodyClick} dangerouslySetInnerHTML={{ __html: md.html }} />

            {post.tags.length > 0 && (
              <ul className="blog-tags" aria-label="Tags">
                {post.tags.map((t) => (
                  <li key={t}>#{t}</li>
                ))}
              </ul>
            )}

            {course && (
              <aside aria-label="Related course" className="blog-pathway">
                <div className="eyebrow">Learn this with TopQ Academy</div>
                <p className="mt-2 font-display text-2xl font-bold text-ink">{course.shortName}</p>
                <p className="mt-1 text-sm text-ink-muted leading-relaxed font-sans">
                  {course.duration ? `${course.duration} · ` : ''}
                  {course.mode}
                </p>
                <div className="mt-5 flex flex-wrap gap-3 font-sans">
                  {preview ? (
                    <span className="btn btn-accent">Explore the course</span>
                  ) : (
                    <Link href={coursePath(course)} className="btn btn-accent">
                      <GraduationCap className="w-4 h-4" />
                      <span>Explore the course</span>
                    </Link>
                  )}
                  <button type="button" onClick={() => onOpenGuidance?.(course.pathway)} className="btn btn-ghost surface-raised !border-0">
                    <span>Talk to a counsellor</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </aside>
            )}

            <AuthorBox post={post} />
          </div>
        </div>
      </Band>
    </article>
  );
};

export const BlogPostPage: React.FC<{ slug: string; onOpenGuidance: OpenGuidance }> = ({ slug, onOpenGuidance }) => {
  const { post, status } = useBlogPost(slug);
  const { summaries, categories } = useBlogIndex();
  const missing = status === 'missing';
  useBlogSeo(!!post, missing);

  if (missing) return <NotFoundPage />;
  if (!post) {
    return status === 'error' ? (
      <div className="max-w-3xl mx-auto px-4 pt-24 min-h-[60vh]">
        <LoadError />
      </div>
    ) : (
      <div className="min-h-screen" aria-busy="true" />
    );
  }

  const cats = categories ?? [];
  const related = summaries ? relatedPosts(post, summaries, 3) : [];
  const course = COURSES.find((c) => c.slug === post.relatedCourse && c.published);

  return (
    <div className="text-left pb-10">
      <BlogArticle post={post} categories={cats} onOpenGuidance={onOpenGuidance} />

      {related.length > 0 && (
        <nav aria-labelledby="related-title" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14">
          <div className="flex items-end justify-between gap-4">
            <h2 id="related-title" className="font-display text-2xl sm:text-3xl font-bold text-ink">
              Related articles
            </h2>
            <Link href={BLOG_INDEX.path} className="text-sm font-semibold text-accent inline-flex items-center gap-1.5">
              All articles <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <ul className="blog-grid mt-6">
            {related.map((p) => (
              <PostCard key={p.slug} post={p} cats={cats} />
            ))}
          </ul>
        </nav>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14">
        <EnquiryCta onOpenGuidance={onOpenGuidance} track={course?.pathway} />
      </div>
    </div>
  );
};

export default BlogPostPage;
