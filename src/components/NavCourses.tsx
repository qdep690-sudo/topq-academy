/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - Courses entry in the navigation
 *  - <NavCoursesDesktop />: the "Courses" link in the bar. Clicking it still
 *    scrolls to the homepage pathways section; hover or focus opens a panel
 *    that links to each published course page. The panel reuses the blog
 *    preview's styles (index.css, "Navbar: blog") so the two menus match.
 *  - <NavCoursesDrawerLinks />: the same course links, nested under the
 *    Courses row of the mobile drawer.
 * The panel stays in the DOM (hidden when closed) so its links are crawlable.
 */

import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronDown, ChevronRight } from 'lucide-react';
import { Link, useRouter } from '../lib/router';
import { COURSES, coursePath } from '../data/courses';
import { PATHWAYS } from '../data/pathways';

/** Published courses everywhere, drafts on the dev server only (same rule as the course route). */
const navCourses = () => COURSES.filter((c) => c.published || import.meta.env.DEV);
export const coursesInNav = () => navCourses().length > 0;

/** "12 weeks (3 months)" -> "12 weeks" for the chip. */
const shortDuration = (d: string) => d.split(' (')[0];

const CLOSE_DELAY = 140;

interface NavCoursesDesktopProps {
  label: string;
  /** Homepage section link (the bar item's own destination). */
  href: string;
  /** Underline state: section in view, or a course page is open. */
  active: boolean;
  onGo: () => void;
}

export const NavCoursesDesktop: React.FC<NavCoursesDesktopProps> = ({ label, href, active, onGo }) => {
  const { currentPath } = useRouter();
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const courses = navCourses();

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

  const onCourse = currentPath === '/courses' || currentPath.startsWith('/courses/');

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
      <a
        href={href}
        onClick={(e) => {
          e.preventDefault();
          setOpen(false);
          onGo();
        }}
        aria-current={onCourse ? 'page' : active ? 'location' : undefined}
        className={`relative py-1 whitespace-nowrap transition-colors group inline-flex items-center gap-1 ${
          active || onCourse || open ? 'text-ink' : 'text-ink-muted hover:text-ink'
        }`}
      >
        {label}
        <ChevronDown
          aria-hidden="true"
          className={`w-3.5 h-3.5 transition-transform duration-300 ${open ? 'rotate-180 text-accent' : ''}`}
        />
        <span
          aria-hidden="true"
          className={`absolute left-0 -bottom-0.5 h-[2px] rounded-full bg-[var(--accent)] transition-all duration-300 ${
            active || onCourse ? 'w-full' : 'w-0 group-hover:w-full'
          }`}
        />
      </a>

      <div className="nb-panel nb-panel--start" role="region" aria-label="Course pages" hidden={!open}>
        <div className="nb-panel-head">
          <span className="nb-eyebrow">
            Courses · Online &amp; Mysore campus<span className="nb-caret" aria-hidden="true" />
          </span>
        </div>
        <ul className="nb-list">
          {courses.map((c, i) => (
            <li key={c.slug} style={{ '--i': i } as React.CSSProperties}>
              <Link href={coursePath(c)} className="nb-item" onClick={() => setOpen(false)}>
                <span className="nb-item-meta">
                  <span className="nb-chip">{shortDuration(c.duration)}</span>
                  <span>Route {PATHWAYS.find((x) => x.name === c.pathway)?.index ?? `0${i + 1}`}</span>
                </span>
                <span className="nb-item-title">{c.shortName} Course</span>
                <ArrowUpRight className="nb-item-arrow w-4 h-4" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
        <Link
          href="/courses"
          className="nb-all"
          style={{ '--i': courses.length } as React.CSSProperties}
          onClick={() => setOpen(false)}
        >
          <span>Compare all courses</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};

/** Course page links nested under the drawer's Courses row. `onGo` closes the drawer. */
export const NavCoursesDrawerLinks: React.FC<{ onGo: () => void }> = ({ onGo }) => {
  const { currentPath } = useRouter();
  const courses = navCourses();
  if (!courses.length) return null;
  return (
    <ul aria-label="Course pages" className="ml-12 mt-1 mb-2 space-y-1">
      {courses.map((c) => {
        const href = coursePath(c);
        const current = currentPath === href;
        return (
          <li key={c.slug}>
            <Link
              href={href}
              onClick={onGo}
              aria-current={current ? 'page' : undefined}
              className={`group flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-xs font-bold transition-colors hover:bg-[var(--accent-soft)] ${
                current ? 'text-accent' : 'text-ink-muted hover:text-accent'
              }`}
            >
              <span>{c.shortName} Course</span>
              <ChevronRight className="w-3.5 h-3.5 text-ink-faint group-hover:text-accent group-hover:translate-x-0.5 transition-all" />
            </Link>
          </li>
        );
      })}
      <li>
        <Link
          href="/courses"
          onClick={onGo}
          aria-current={currentPath === '/courses' ? 'page' : undefined}
          className={`group flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-xs font-bold transition-colors hover:bg-[var(--accent-soft)] ${
            currentPath === '/courses' ? 'text-accent' : 'text-ink-muted hover:text-accent'
          }`}
        >
          <span>Compare all courses</span>
          <ChevronRight className="w-3.5 h-3.5 text-ink-faint group-hover:text-accent group-hover:translate-x-0.5 transition-all" />
        </Link>
      </li>
    </ul>
  );
};
