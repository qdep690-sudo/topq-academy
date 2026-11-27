/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - blog index (/blog) and blog posts (/blog/<slug>)
 * Content lives in src/data/blog.ts. Draft posts are only reachable on the
 * dev server; in production they are not routed at all. The prerendered HTML
 * for these pages is in scripts/seo-pages.ts: keep the two in step.
 */

import React from 'react';
import { ArrowLeft, ArrowRight, BookOpen, CalendarDays, Clock, GraduationCap } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { Band } from '../components/Band';
import { Reveal } from '../lib/anim';
import { Link } from '../lib/router';
import { BLOG_INDEX, BLOG_POSTS, blogPath, formatDate, readingMinutes, relatedPosts, type BlogPost } from '../data/blog';
import { COURSES, coursePath } from '../data/courses';

/** Published posts everywhere, drafts too on the dev server. */
const visiblePosts = () => BLOG_POSTS.filter((p) => p.published || import.meta.env.DEV);

const Meta: React.FC<{ post: BlogPost }> = ({ post }) => (
  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-faint">
    <span className="text-accent font-semibold">{post.category}</span>
    <span className="inline-flex items-center gap-1.5">
      <CalendarDays className="w-3.5 h-3.5" />
      <time dateTime={post.datePublished}>{formatDate(post.datePublished)}</time>
    </span>
    <span className="inline-flex items-center gap-1.5">
      <Clock className="w-3.5 h-3.5" />
      {readingMinutes(post)} min read
    </span>
    {!post.published && <span className="text-accent">Draft (dev only)</span>}
  </div>
);

/** `heading`: h2 on the blog index (each post is a top-level item), h3 under "More Guides". */
const PostCard: React.FC<{ post: BlogPost; heading?: 'h2' | 'h3' }> = ({ post, heading: H = 'h2' }) => (
  <li>
    <Link
      href={blogPath(post)}
      className="group surface-card rounded-2xl p-6 h-full flex flex-col gap-3 hover:-translate-y-0.5 transition-transform"
    >
      <Meta post={post} />
      <H className="font-display text-xl sm:text-2xl font-bold text-ink tracking-tight leading-snug group-hover:text-accent transition-colors">
        {post.title}
      </H>
      <p className="text-sm text-ink-muted leading-relaxed">{post.excerpt}</p>
      <span className="mt-auto pt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
        Read the guide <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
      </span>
    </Link>
  </li>
);

export const BlogIndexPage: React.FC = () => {
  const posts = visiblePosts();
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <Reveal>
            <ul className="grid gap-5 md:grid-cols-2">
              {posts.map((p) => (
                <PostCard key={p.slug} post={p} />
              ))}
            </ul>
          </Reveal>
        </div>
      </Band>
    </div>
  );
};

interface BlogPostPageProps {
  post: BlogPost;
  onOpenGuidance: (trackName?: string) => void;
}

export const BlogPostPage: React.FC<BlogPostPageProps> = ({ post, onOpenGuidance }) => {
  const course = COURSES.find((c) => c.slug === post.relatedCourse && (c.published || import.meta.env.DEV));
  const related = relatedPosts(post, visiblePosts());

  return (
    <div className="text-left pb-10">
      <article>
        <header className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 sm:pt-16 sm:pb-16 relative">
          <div className="absolute -inset-8 heading-scrim blur-2xl -z-10 pointer-events-none rounded-[3rem]" />
          <Reveal y={16}>
            <nav aria-label="Breadcrumb" className="text-sm font-semibold text-ink-muted">
              <Link href={BLOG_INDEX.path} className="inline-flex items-center gap-1.5 hover:text-accent transition-colors">
                <ArrowLeft className="w-4 h-4" /> All guides
              </Link>
            </nav>
            <div className="mt-6">
              <Meta post={post} />
            </div>
            <h1 className="font-display mt-4 text-3xl sm:text-5xl font-bold tracking-tight leading-[1.1] text-ink">
              {post.title}
            </h1>
            <p className="mt-5 text-base sm:text-lg text-ink-muted font-medium leading-relaxed">{post.excerpt}</p>
          </Reveal>
        </header>

        <Band>
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
            {post.sections.map((s, i) => {
              const id = `${post.slug}-${i + 1}`;
              return (
                <section key={s.heading} aria-labelledby={id} className="py-6 first:pt-0">
                  <Reveal>
                    <h2 id={id} className="font-display text-2xl sm:text-3xl font-bold text-ink tracking-tight leading-[1.15]">
                      {s.heading}
                    </h2>
                    <div className="mt-4 space-y-4 text-base text-ink-muted font-medium leading-relaxed">
                      {s.paragraphs?.map((p) => <p key={p}>{p}</p>)}
                      {s.items && (
                        <ul className="list-disc pl-5 space-y-2 marker:text-[var(--accent)]">
                          {s.items.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </Reveal>
                </section>
              );
            })}

            {course && (
              <aside aria-label="Related pathway" className="mt-8 surface-card rounded-2xl p-6 sm:p-8">
                <div className="eyebrow">Related Pathway</div>
                <p className="mt-2 font-display text-2xl font-bold text-ink">{course.shortName}</p>
                <p className="mt-2 text-sm text-ink-muted leading-relaxed">
                  {course.duration ? `${course.duration} · ` : ''}
                  {course.mode}
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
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
        </Band>
      </article>

      {related.length > 0 && (
        <nav aria-labelledby="more-guides" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
          <h2 id="more-guides" className="font-display text-2xl sm:text-3xl font-bold text-ink">
            More Guides
          </h2>
          <ul className="mt-5 grid gap-5 md:grid-cols-2">
            {related.map((p) => (
              <PostCard key={p.slug} post={p} heading="h3" />
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
};

export default BlogPostPage;
