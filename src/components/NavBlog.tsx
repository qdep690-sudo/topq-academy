/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - Blog entry in the navigation
 *  - <NavBlogDesktop />: a pill with a slowly orbiting gradient border and a
 *    "page being written" icon. Hover or focus opens a preview of the latest
 *    guides, whose rows cascade in one after another.
 *  - <NavBlogDrawer />: the same idea as a featured card for the mobile drawer.
 * All motion is CSS (index.css, "Navbar: blog") and stops under reduced motion.
 */

import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Link, useRouter } from '../lib/router';
import { BLOG_INDEX, blogPath, categoryName, type BlogCategory, type BlogSummary } from '../data/blog';
import { loadBlogIndex, peekBlog } from '../lib/blogStore';

/** The blog always has published posts, so the nav entry is always shown. */
export const blogInNav = () => true;

/**
 * Latest posts for the previews. The data is fetched only when a preview
 * opens (hover / focus / drawer), never on page load.
 */
function useLatest(active: boolean, n: number): { posts: BlogSummary[]; cats: BlogCategory[] } {
  const [, force] = useState(0);
  useEffect(() => {
    if (!active || peekBlog().summaries) return;
    let alive = true;
    void loadBlogIndex().then(() => alive && force((x) => x + 1));
    return () => {
      alive = false;
    };
  }, [active]);
  const { summaries, categories } = peekBlog();
  return { posts: (summaries ?? []).slice(0, n), cats: categories ?? [] };
}

/** A page whose three lines write themselves, then a pen-tip dot blinks. */
export const WritingIcon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={`nb-write ${className}`}>
    <path d="M5 2.75h7l3.25 3.25v11.25H5z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    <path d="M12 2.75V6h3.25" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    <path className="nb-line nb-line-1" d="M7.5 9.25h5.5" pathLength={1} />
    <path className="nb-line nb-line-2" d="M7.5 12h5.5" pathLength={1} />
    <path className="nb-line nb-line-3" d="M7.5 14.75h3.25" pathLength={1} />
    <circle className="nb-nib" cx="12.4" cy="14.75" r="0.95" />
  </svg>
);

const CLOSE_DELAY = 140;

export const NavBlogDesktop: React.FC = () => {
  const { currentPath } = useRouter();
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const active = currentPath === BLOG_INDEX.path || currentPath.startsWith(`${BLOG_INDEX.path}/`);
  const { posts: latest, cats } = useLatest(open, 3);

  const show = () => {
    window.clearTimeout(timer.current);
    setOpen(true);
  };
  const hide = (delay = CLOSE_DELAY) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(false), delay);
  };

  // Close on route change and with Escape
  useEffect(() => setOpen(false), [currentPath]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <div
      ref={wrap}
      className="relative"
      onMouseEnter={show}
      onMouseLeave={() => hide()}
      onFocus={show}
      onBlur={(e) => {
        if (!wrap.current?.contains(e.relatedTarget as Node | null)) hide(0);
      }}
    >
      <Link
        href={BLOG_INDEX.path}
        aria-current={active ? 'page' : undefined}
        className={`nb-pill ${active ? 'is-active' : ''} ${open ? 'is-open' : ''}`}
      >
        <WritingIcon className="w-[1.05rem] h-[1.05rem]" />
        <span className="nb-label">Blog</span>
      </Link>

      {open && latest.length > 0 && (
        <div className="nb-panel" role="region" aria-label="Latest articles">
          <div className="nb-panel-head">
            <span className="nb-eyebrow">
              Fresh from the blog<span className="nb-caret" aria-hidden="true" />
            </span>
          </div>
          <ul className="nb-list">
            {latest.map((p, i) => (
              <li key={p.slug} style={{ '--i': i } as React.CSSProperties}>
                <Link href={blogPath(p.slug)} className="nb-item" onClick={() => setOpen(false)}>
                  <span className="nb-item-meta">
                    <span className="nb-chip">{categoryName(cats, p.category)}</span>
                  </span>
                  <span className="nb-item-title">{p.title}</span>
                  <ArrowUpRight className="nb-item-arrow w-4 h-4" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href={BLOG_INDEX.path}
            className="nb-all"
            style={{ '--i': latest.length } as React.CSSProperties}
            onClick={() => setOpen(false)}
          >
            <span>All articles</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}
    </div>
  );
};

/** Featured blog card in the mobile drawer. `onGo` closes the drawer. */
/** Small screens: the same pill in the header bar, a plain link (no hover preview on touch). */
export const NavBlogMobile: React.FC = () => {
  const { currentPath } = useRouter();
  const active = currentPath === BLOG_INDEX.path || currentPath.startsWith(`${BLOG_INDEX.path}/`);
  return (
    <Link href={BLOG_INDEX.path} aria-current={active ? 'page' : undefined} className={`nb-pill nb-pill--sm ${active ? 'is-active' : ''}`}>
      <WritingIcon className="w-4 h-4" />
      <span className="nb-label">Blog</span>
    </Link>
  );
};

export const NavBlogDrawer: React.FC<{ onGo: () => void }> = ({ onGo }) => {
  // the drawer is mounted only while open
  const { posts: latest, cats } = useLatest(true, 2);
  return (
    <div className="nb-card">
      <Link href={BLOG_INDEX.path} onClick={onGo} className="nb-card-head group">
        <span className="nb-card-icon">
          <WritingIcon className="w-5 h-5" />
        </span>
        <span className="flex-1 min-w-0">
          <span className="block text-sm font-bold text-ink group-hover:text-accent transition-colors">AI Insights &amp; Career Guides</span>
          <span className="block text-[10px] text-ink-faint font-medium">Generative AI, agents, ML &amp; careers, in plain language</span>
        </span>
        <ArrowRight className="w-4 h-4 text-ink-faint group-hover:text-accent group-hover:translate-x-0.5 transition-all" />
      </Link>
      <ul className="nb-card-list">
        {latest.map((p, i) => (
          <li key={p.slug} style={{ '--i': i + 1 } as React.CSSProperties}>
            <Link href={blogPath(p.slug)} onClick={onGo} className="nb-card-item">
              <span className="nb-chip">{categoryName(cats, p.category)}</span>
              <span className="nb-card-title">{p.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};
