/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TOPq Academy - Navbar Component
 * Editorial floating navigation:
 * - Brand wordmark, homepage section links, theme switch, signed-in session, Get Guidance
 * - Elevates to a raised surface once the page is scrolled
 * - Blog: an animated pill with a latest-guides preview (NavBlog.tsx)
 * - Courses: a menu of the course pages on the Courses link (NavCourses.tsx)
 * - Section links with their own page (Courses, AI Insights, Why TOPq Academy) carry that page's
 *   URL as href, so crawlers reach /courses, /aiimpact and /placementdesk from every page
 * - Small screens: a drawer with a featured blog card, the five homepage section links
 *   (course pages nested under Courses) and links to Placement Desk, About and Contact
 */

import React, { useState, useEffect } from 'react';
import {
  Sun,
  Moon,
  ArrowRight,
  Menu,
  X,
  ChevronRight,
  Sparkles,
  Award,
  Cpu,
  LogOut,
  Route,
  Users,
  Briefcase,
  Info,
  MapPin,
} from 'lucide-react';
import { useRouter } from '../lib/router';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from './BrandLogo';
import { useGoHome, useGoToSection } from '../lib/sectionNav';
import { NavBlogDesktop, NavBlogDrawer, NavBlogMobile, blogInNav } from './NavBlog';
import { NavCoursesDesktop, NavCoursesDrawerLinks, coursesInNav } from './NavCourses';
import { MASTERCLASS_PATH } from '../data/masterclass';

interface NavbarProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenGuidance: (trackName?: string) => void;
}

/** Single navigation structure shared by the desktop bar and the drawer. */
type NavItem =
  | { kind: 'page'; path: string; label: string; icon: React.ElementType; tag: string }
  /**
   * `path` is the page the section lives on (homepage when omitted).
   * `page`: a dedicated page covering the same topic. The link's href points
   * there (so crawlers and new-tab clicks reach the real page); a normal click
   * on the homepage still scrolls to the section, and elsewhere opens the page.
   */
  | { kind: 'section'; id: string; path?: string; page?: string; label: string; icon: React.ElementType; tag: string };


/** Homepage sections in the bar (and the drawer), in page order. */
const HOME_LINKS: Extract<NavItem, { kind: 'section' }>[] = [
  { kind: 'section', id: 'gen-ai', label: 'AI Lab', icon: Cpu, tag: 'Watch a multi-agent AI system at work' },
  { kind: 'section', id: 'ai-impact', page: '/aiimpact', label: 'AI Insights', icon: Sparkles, tag: 'The AI job market, in research & the news' },
  // "Courses": scrolls to the pathways section; also opens the course-pages menu (NavCourses.tsx)
  { kind: 'section', id: 'tracks', page: '/courses', label: 'Courses', icon: Route, tag: 'Choose what you want to build' },
  { kind: 'section', id: 'placement', page: '/placementdesk', label: 'Why TOPq Academy', icon: Award, tag: 'Mentorship, portfolio & referrals' },
  { kind: 'section', id: 'alumni', label: 'Alumni', icon: Users, tag: 'Meet the minds building the future' },
];

/** Site pages listed in the menu drawer (the bar keeps About & Contact in the footer). */
const PAGE_LINKS: Extract<NavItem, { kind: 'page' }>[] = [
  { kind: 'page', path: MASTERCLASS_PATH, label: 'Weekend Masterclass', icon: Sparkles, tag: 'GenAI & Agentic AI weekend session in Mysore' },
  { kind: 'page', path: '/placementdesk', label: 'Placement Desk', icon: Briefcase, tag: 'Mock interviews, resume reviews & referrals' },
  { kind: 'page', path: '/about', label: 'About TOPq Academy', icon: Info, tag: 'Who we are and how we teach' },
  { kind: 'page', path: '/contact', label: 'Contact & Campus', icon: MapPin, tag: 'Call, WhatsApp or visit us in Mysore' },
];

/** href for a bar link: the dedicated page when there is one, else the homepage section. */
const linkHref = (l: Extract<NavItem, { kind: 'section' }>) => l.page ?? `/#${l.id}`;


export const Navbar: React.FC<NavbarProps> = ({
  isDark,
  onToggleTheme,
  onOpenGuidance,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { navigate, currentPath } = useRouter();
  const { user, profile, logout } = useAuth();

  // Night mode: while the homepage's dark hero is behind the bar, the bar uses dark tokens.
  const [overNight, setOverNight] = useState(false);

  // Elevate navbar surface after slight scroll
  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 24);
      const hero = currentPath === '/' ? document.getElementById('hero') : null;
      setOverNight(Boolean(hero && hero.getBoundingClientRect().bottom > window.innerHeight * 0.45));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    // the hero mounts with the route; re-check once it has rendered
    const id = window.setTimeout(onScroll, 120);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(id);
    };
  }, [currentPath]);

  // Prevent background scroll when drawer is open
  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  const goToSection = useGoToSection();
  const goHome = useGoHome();

  // Close the drawer with Escape
  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isMobileMenuOpen]);

  const go = (item: NavItem) => {
    setIsMobileMenuOpen(false);
    if (item.kind === 'page') navigate(item.path);
    // away from the homepage, a section that has its own page opens that page
    else if (item.page && currentPath !== (item.path ?? '/')) navigate(item.page);
    else window.setTimeout(() => goToSection(item.id, item.path), 60);
  };

  // Highlight the homepage section currently in view
  const [activeSection, setActiveSection] = useState<string | null>(null);
  useEffect(() => {
    setActiveSection(null);
    if (currentPath !== '/') return;
    let io: IntersectionObserver | null = null;
    const t = window.setTimeout(() => {
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) setActiveSection(e.target.id);
            else setActiveSection((cur) => (cur === e.target.id ? null : cur));
          });
        },
        // a section counts as "current" while it crosses the middle band of the screen
        { rootMargin: '-45% 0px -50% 0px' }
      );
      HOME_LINKS.forEach((l) => {
        const el = document.getElementById(l.id);
        if (el) io?.observe(el);
      });
    }, 300);
    return () => {
      window.clearTimeout(t);
      io?.disconnect();
    };
  }, [currentPath]);

  return (
    <>
      <header
        className={`sticky top-0 z-50 w-full transition-all duration-300 ${overNight && !isDark ? 'dark' : ''} ${
          isScrolled ? 'glass-nav' : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[4.5rem] flex items-center justify-between gap-4">
          {/* Brand Wordmark: always home (top of the homepage) */}
          <a
            href="/"
            aria-label="TOPq Academy home"
            onClick={(e) => {
              e.preventDefault();
              setIsMobileMenuOpen(false);
              goHome();
            }}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-lg p-1 cursor-pointer"
          >
            <BrandLogo
              size={36}
              compactOnMobile
              className="text-ink transition-transform duration-300 group-hover:-translate-y-0.5"
            />
          </a>

          {/* Homepage sections (other pages live in the menu drawer) */}
          <nav aria-label="Main" className="hidden lg:flex items-center gap-4 xl:gap-6 text-[0.8125rem] font-semibold">
            {HOME_LINKS.map((link) => {
              const active = activeSection === link.id;
              if (link.id === 'tracks' && coursesInNav()) {
                return (
                  <NavCoursesDesktop key={link.id} label={link.label} href={linkHref(link)} active={active} onGo={() => go(link)} />
                );
              }
              return (
                <a
                  key={link.id}
                  href={linkHref(link)}
                  onClick={(e) => {
                    e.preventDefault();
                    go(link);
                  }}
                  aria-current={active ? 'location' : link.page && currentPath === link.page ? 'page' : undefined}
                  className={`relative py-1 whitespace-nowrap transition-colors group ${
                    active || (link.page && currentPath === link.page) ? 'text-ink' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {link.label}
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 -bottom-0.5 h-[2px] rounded-full bg-[var(--accent)] transition-all duration-300 ${
                      active ? 'w-full' : 'w-0 group-hover:w-full'
                    }`}
                  />
                </a>
              );
            })}
            <a
              href={MASTERCLASS_PATH}
              onClick={(e) => {
                e.preventDefault();
                setIsMobileMenuOpen(false);
                navigate(MASTERCLASS_PATH);
              }}
              aria-current={currentPath === MASTERCLASS_PATH ? 'page' : undefined}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full whitespace-nowrap text-xs font-bold border transition-all ${
                currentPath === MASTERCLASS_PATH
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-accent'
                  : 'border-[var(--accent)]/35 bg-[var(--accent-soft)] text-ink hover:border-[var(--accent)] hover:text-accent'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--brand)] animate-pulse" aria-hidden="true" />
              <span>Weekend Masterclass</span>
            </a>
            {blogInNav() && (
              <>
                <span aria-hidden="true" className="h-5 w-px bg-[var(--line-strong)] -mx-1" />
                <NavBlogDesktop />
              </>
            )}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Signed-in session (log in / register live in the menu drawer) */}
            {(user || profile) && (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => navigate('/dashboard')}
                  className="flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full surface-tint text-xs font-bold text-ink hover:border-[var(--accent)] transition-all cursor-pointer"
                >
                  <span className="w-6 h-6 rounded-full bg-[var(--brand)] text-[var(--brand-ink)] flex items-center justify-center text-[10px] font-bold">
                    {(profile?.name || user?.email || 'U')[0]?.toUpperCase()}
                  </span>
                  <span className="hidden sm:inline">
                    {profile?.name?.split(' ')[0] || 'Dashboard'}
                  </span>
                </button>
                <button
                  onClick={async () => {
                    await logout();
                    // the dashboard is for signed-in students only
                    if (currentPath === '/dashboard') navigate('/');
                  }}
                  title="Sign out"
                  className="p-2 rounded-full text-ink-faint hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Blog, always visible on small screens (large screens have it in the bar) */}
            {blogInNav() && (
              <span className="lg:hidden inline-flex">
                <NavBlogMobile />
              </span>
            )}

            {/* Theme toggle */}
            <button
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2.5 rounded-full text-ink-muted hover:text-ink hover:bg-[var(--accent-soft)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer"
              title={isDark ? 'Switch to Day Alpine View' : 'Switch to Night Starlight View'}
            >
              {isDark ? (
                <Sun className="w-[1.15rem] h-[1.15rem] text-gold" />
              ) : (
                <Moon className="w-[1.15rem] h-[1.15rem]" />
              )}
            </button>

            {/* Primary CTA */}
            <button
              onClick={() => onOpenGuidance()}
              className="hidden lg:inline-flex btn btn-primary btn-sm"
            >
              <span>Get Guidance</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            {/* Drawer trigger (small screens only; large screens show the links in the bar) */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={isMobileMenuOpen}
              className="lg:hidden p-2.5 rounded-full surface-tint text-ink transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] hover:scale-105 active:scale-95 cursor-pointer"
              title="Open navigation menu"
            >
              <Menu className="w-[1.15rem] h-[1.15rem]" />
            </button>
          </div>
        </div>
      </header>

      {/* Full-height Drawer */}
      {isMobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          className="fixed inset-0 z-[70] flex justify-end bg-black/60 backdrop-blur-sm animate-fade-in"
        >
          <div
            className="absolute inset-0 -z-10"
            onClick={() => setIsMobileMenuOpen(false)}
          />

          <div className="relative w-full max-w-md h-full max-h-screen overflow-y-auto band border-l hairline shadow-2xl p-5 sm:p-7 flex flex-col justify-between text-left gap-8">
            <div className="space-y-8">
              {/* Drawer header */}
              <div className="flex items-center justify-between border-b hairline pb-5">
                <div className="space-y-1.5">
                  <a
                    href="/"
                    aria-label="TOPq Academy home"
                    onClick={(e) => {
                      e.preventDefault();
                      setIsMobileMenuOpen(false);
                      goHome();
                    }}
                    className="inline-block text-ink rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                  >
                    <BrandLogo size={34} />
                  </a>
                  <p className="text-[11px] font-medium text-ink-faint">
                    Navigation
                  </p>
                </div>

                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2 rounded-full text-ink-faint hover:text-ink surface-tint transition-colors cursor-pointer"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Featured: the blog */}
              <NavBlogDrawer onGo={() => setIsMobileMenuOpen(false)} />

              {/* The five homepage sections */}
              <nav aria-label="Homepage sections" className="space-y-1.5">
                {HOME_LINKS.map((item) => {
                  const Icon = item.icon;
                  const active = activeSection === item.id;
                  return (
                    <React.Fragment key={item.id}>
                    <button
                      onClick={() => go(item)}
                      aria-current={active ? 'location' : undefined}
                      className={`w-full flex items-center justify-between p-3.5 rounded-2xl surface-tint transition-all text-left group cursor-pointer ${
                        active ? 'border-[var(--accent)]' : 'hover:border-[var(--accent)]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] text-accent flex items-center justify-center">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-sm font-bold text-ink group-hover:text-accent transition-colors">{item.label}</div>
                          <div className="text-[10px] text-ink-faint font-medium">{item.tag}</div>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-ink-faint group-hover:text-accent group-hover:translate-x-0.5 transition-all" />
                    </button>
                    {item.id === 'tracks' && <NavCoursesDrawerLinks onGo={() => setIsMobileMenuOpen(false)} />}
                    </React.Fragment>
                  );
                })}
              </nav>

              {/* Site pages */}
              <nav aria-label="More pages" className="space-y-1.5">
                <p className="eyebrow mb-3">More from TOPq Academy</p>
                {PAGE_LINKS.map((item) => {
                  const Icon = item.icon;
                  const current = currentPath === item.path;
                  const isMasterclass = item.path === MASTERCLASS_PATH;
                  return (
                    <a
                      key={item.path}
                      href={item.path}
                      onClick={(e) => {
                        e.preventDefault();
                        go(item);
                      }}
                      aria-current={current ? 'page' : undefined}
                      className={`w-full flex items-center justify-between p-3.5 rounded-2xl surface-tint transition-all text-left group ${
                        current || isMasterclass ? 'border-[var(--accent)]' : 'hover:border-[var(--accent)]'
                      } ${isMasterclass ? 'bg-[var(--accent-soft)]' : ''}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] text-accent flex items-center justify-center">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-sm font-bold text-ink group-hover:text-accent transition-colors flex items-center gap-2">
                            <span>{item.label}</span>
                            {isMasterclass && (
                              <span className="px-1.5 py-0.5 rounded-full bg-[var(--brand)] text-[var(--brand-ink)] font-mono text-[9px] font-bold uppercase tracking-wider">
                                Mysore
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-ink-faint font-medium">{item.tag}</div>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-ink-faint group-hover:text-accent group-hover:translate-x-0.5 transition-all" />
                    </a>
                  );
                })}
              </nav>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
