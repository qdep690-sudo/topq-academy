/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - blog index (/blog) and blog posts (/blog/<slug>)
 * Content lives in src/data/blog.ts. Draft posts are only reachable on the
 * dev server; in production they are not routed at all. The prerendered HTML
 * for these pages is in scripts/seo-pages.ts: keep the two in step.
 *
 * Layout is editorial (a reading-first feed and article, in the spirit of
 * long-form blogging platforms): a featured story, a hairline-separated feed
 * with cover art, and posts set in a serif reading column with a sticky
 * contents rail. Each post's cover is a generated regression plot
 * (components/BlogArt) and sections are divided by a small fitted-line rule.
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Check, GraduationCap, Link2 } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { Band } from '../components/Band';
import { BrandMark } from '../components/BrandLogo';
import { BlogArt, RegressionRule } from '../components/BlogArt';
import { Reveal } from '../lib/anim';
import { Link } from '../lib/router';
import { scrollToElement } from '../lib/smoothScroll';
import { BLOG_INDEX, BLOG_POSTS, blogPath, formatDate, relatedPosts, type BlogPost } from '../data/blog';
import { COURSES, coursePath } from '../data/courses';
import './blog.css';

/** Published posts everywhere, drafts too on the dev server. */
const visiblePosts = () => BLOG_POSTS.filter((p) => p.published || import.meta.env.DEV);

/** Publisher line: brand mark, name, date (and the draft flag on the dev server). */
const Byline: React.FC<{ post: BlogPost; size?: 'sm' | 'md' }> = ({ post, size = 'sm' }) => (
  <div className={`blog-byline blog-byline--${size}`}>
    <BrandMark size={size === 'md' ? 40 : 20} className="shrink-0 rounded-full" />
    <div className="min-w-0">
      <div className="blog-byline-name">
        TopQ Academy
        <span className="blog-byline-in">
          in <span className="text-accent">{post.category}</span>
        </span>
      </div>
      {size === 'md' && (
        <div className="blog-byline-date">
          <time dateTime={post.datePublished}>{formatDate(post.datePublished)}</time>
          {!post.published && <span className="text-accent"> · Draft (dev only)</span>}
        </div>
      )}
    </div>
  </div>
);

/** `heading`: h2 on the blog index (each post is a top-level item), h3 under "More Guides". */
const FeedItem: React.FC<{ post: BlogPost; heading?: 'h2' | 'h3' }> = ({ post, heading: H = 'h2' }) => (
  <li>
    <Link href={blogPath(post)} className="blog-feed-item group">
      <div className="min-w-0 flex-1">
        <Byline post={post} />
        <H className="blog-feed-title">{post.title}</H>
        <p className="blog-feed-excerpt">{post.excerpt}</p>
        <div className="blog-feed-meta">
          <time dateTime={post.datePublished}>{formatDate(post.datePublished)}</time>
          {!post.published && <span className="text-accent">Draft (dev only)</span>}
          <span className="blog-feed-read">
            Read <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
      <div className="blog-feed-thumb">
        <BlogArt slug={post.slug} cluster={post.cluster} />
      </div>
    </Link>
  </li>
);

const FeaturedPost: React.FC<{ post: BlogPost }> = ({ post }) => (
  <Link href={blogPath(post)} className="blog-featured group">
    <div className="blog-featured-art">
      <BlogArt slug={post.slug} cluster={post.cluster} variant="cover" />
    </div>
    <div className="blog-featured-body">
      <span className="blog-chip">Featured guide</span>
      <Byline post={post} />
      <h2 className="blog-featured-title">{post.title}</h2>
      <p className="blog-featured-excerpt">{post.excerpt}</p>
      <div className="blog-feed-meta">
        <time dateTime={post.datePublished}>{formatDate(post.datePublished)}</time>
        {!post.published && <span className="text-accent">Draft (dev only)</span>}
        <span className="blog-feed-read">
          Read the guide <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </div>
  </Link>
);

export const BlogIndexPage: React.FC = () => {
  const posts = visiblePosts();
  const topics = useMemo(() => Array.from(new Set(posts.map((p) => p.category))), [posts]);
  const [topic, setTopic] = useState<string | null>(null);
  const shown = topic ? posts.filter((p) => p.category === topic) : posts;
  const [featured, ...rest] = shown;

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
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          {topics.length > 1 && (
            <div className="blog-topics" role="toolbar" aria-label="Filter guides by topic">
              {[null, ...topics].map((t) => (
                <button
                  key={t ?? 'all'}
                  type="button"
                  aria-pressed={topic === t}
                  onClick={() => setTopic(t)}
                  className={`blog-topic ${topic === t ? 'is-active' : ''}`}
                >
                  {t ?? 'All guides'}
                </button>
              ))}
            </div>
          )}

          <Reveal key={topic ?? 'all'}>
            {featured && <FeaturedPost post={featured} />}
            {rest.length > 0 && (
              <ul className="blog-feed">
                {rest.map((p) => (
                  <FeedItem key={p.slug} post={p} />
                ))}
              </ul>
            )}
          </Reveal>
        </div>
      </Band>
    </div>
  );
};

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
    <button type="button" onClick={copy} className="blog-icon-btn" aria-label={done ? 'Link copied' : 'Copy link to this guide'}>
      {done ? <Check className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
      <span className="hidden sm:inline">{done ? 'Copied' : 'Copy link'}</span>
    </button>
  );
};

/** Sticky contents rail (wide screens): highlights the section being read, fills as you scroll. */
const Contents: React.FC<{ ids: string[]; headings: string[]; articleRef: React.RefObject<HTMLElement | null> }> = ({
  ids,
  headings,
  articleRef,
}) => {
  const [active, setActive] = useState(0);
  const railRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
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
  }, [ids, articleRef]);

  return (
    <nav ref={railRef} aria-label="On this page" className="blog-toc">
      <div className="blog-toc-title">On this page</div>
      <ol>
        {headings.map((h, i) => (
          <li key={ids[i]}>
            <a
              href={`#${ids[i]}`}
              className={i === active ? 'is-active' : undefined}
              onClick={(e) => {
                const el = document.getElementById(ids[i]);
                if (!el) return;
                e.preventDefault();
                scrollToElement(el);
              }}
            >
              {h}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
};

interface BlogPostPageProps {
  post: BlogPost;
  onOpenGuidance: (trackName?: string) => void;
}

export const BlogPostPage: React.FC<BlogPostPageProps> = ({ post, onOpenGuidance }) => {
  const course = COURSES.find((c) => c.slug === post.relatedCourse && (c.published || import.meta.env.DEV));
  const related = relatedPosts(post, visiblePosts());
  const articleRef = useRef<HTMLDivElement | null>(null);
  const ids = useMemo(() => post.sections.map((_, i) => `${post.slug}-${i + 1}`), [post]);
  const headings = useMemo(() => post.sections.map((s) => s.heading), [post]);

  return (
    <div className="text-left pb-10">
      <article>
        <header className="max-w-[46rem] mx-auto px-4 sm:px-6 pt-10 sm:pt-16 relative">
          <div className="absolute -inset-8 heading-scrim blur-2xl -z-10 pointer-events-none rounded-[3rem]" />
          <Reveal y={16}>
            <Breadcrumbs />
            <h1 className="blog-title">{post.title}</h1>
            <p className="blog-subtitle">{post.excerpt}</p>
            <div className="blog-byline-bar">
              <Byline post={post} size="md" />
              <CopyLink />
            </div>
          </Reveal>
        </header>

        <Reveal y={20} delay={0.1} className="max-w-5xl mx-auto px-4 sm:px-6 mt-8 sm:mt-10 mb-10 sm:mb-14">
          <figure className="blog-cover">
            <BlogArt slug={post.slug} cluster={post.cluster} variant="cover" />
          </figure>
        </Reveal>

        <Band>
          <div className="blog-layout px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
            <aside className="blog-layout-rail hidden xl:block">
              <Contents ids={ids} headings={headings} articleRef={articleRef} />
            </aside>

            <div ref={articleRef} className="blog-prose min-w-0">
              {post.sections.map((s, i) => (
                <React.Fragment key={s.heading}>
                  {i > 0 && <RegressionRule />}
                  <section aria-labelledby={ids[i]}>
                    <h2 id={ids[i]}>{s.heading}</h2>
                    {s.paragraphs?.map((p, j) => (
                      <p key={p} className={i === 0 && j === 0 ? 'blog-dropcap' : undefined}>
                        {p}
                      </p>
                    ))}
                    {s.items && (
                      <ul className="blog-list">
                        {s.items.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    )}
                  </section>
                </React.Fragment>
              ))}

              {course && (
                <aside aria-label="Related pathway" className="blog-pathway">
                  <div className="eyebrow">Related Pathway</div>
                  <p className="mt-2 font-display text-2xl font-bold text-ink">{course.shortName}</p>
                  <p className="mt-1 text-sm text-ink-muted leading-relaxed font-sans">
                    {course.duration ? `${course.duration} · ` : ''}
                    {course.mode}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-3 font-sans">
                    <Link href={coursePath(course)} className="btn btn-accent">
                      <GraduationCap className="w-4 h-4" />
                      <span>Explore the pathway</span>
                    </Link>
                    <button onClick={() => onOpenGuidance(course.pathway)} className="btn btn-ghost surface-raised !border-0">
                      <span>Talk to a counsellor</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </aside>
              )}
            </div>
          </div>
        </Band>
      </article>

      {related.length > 0 && (
        <nav aria-labelledby="more-guides" className="blog-more max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
          <h2 id="more-guides" className="font-display text-2xl sm:text-3xl font-bold text-ink">
            More Guides
          </h2>
          <ul className="blog-feed mt-2">
            {related.map((p) => (
              <FeedItem key={p.slug} post={p} heading="h3" />
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
};

export default BlogPostPage;
