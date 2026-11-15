/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - Navbar Component
 * Editorial floating navigation:
 * - Brand wordmark, desktop links, theme switch, auth session, primary CTA
 * - Elevates to a raised surface once the page is scrolled
 * - Full-height drawer: the live pages and homepage sections (same structure
 *   as the desktop links), Get Guidance
 */

import React, { useState, useEffect } from 'react';
import {
  Sun,
  Moon,
  ArrowRight,
  Menu,
  X,
  Layers,
  ChevronRight,
  Sparkles,
  Award,
  LogIn,
  LogOut,
  LayoutDashboard,
  HelpCircle,
  MessageSquare,
} from 'lucide-react';
import { useRouter } from '../lib/router';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from './BrandLogo';
import { useGoToSection } from '../lib/sectionNav';

interface NavbarProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenGuidance: (trackName?: string) => void;
}

/** Single navigation structure shared by the desktop bar and the drawer. */
type NavItem =
  | { kind: 'page'; path: string; label: string; icon: React.ElementType; tag: string }
  | { kind: 'section'; id: string; label: string; icon: React.ElementType; tag: string };

const NAV_ITEMS: NavItem[] = [
  { kind: 'page', path: '/genai', label: 'Gen AI Tracks', icon: Layers, tag: 'Programs, pathways & syllabus' },
  { kind: 'page', path: '/aiimpact', label: 'AI Impact', icon: Sparkles, tag: 'Market signals & research' },
  { kind: 'page', path: '/placementdesk', label: 'Placement Desk', icon: Award, tag: '500+ hiring partners & mock desks' },
];

/** Homepage sections reachable from the drawer (not duplicated by a page above). */
const DRAWER_SECTIONS: NavItem[] = [
  { kind: 'section', id: 'faq', label: 'Admissions & FAQ', icon: HelpCircle, tag: 'Answers before you apply' },
  { kind: 'section', id: 'contact', label: 'Contact & Enquiry', icon: MessageSquare, tag: 'Mysore campus & online batches' },
];

export const Navbar: React.FC<NavbarProps> = ({
  isDark,
  onToggleTheme,
  onOpenGuidance,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { navigate, currentPath } = useRouter();
  const { user, profile, logout } = useAuth();

  // Elevate navbar surface after slight scroll
  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Prevent background scroll when drawer is open
  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  const goToSection = useGoToSection();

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
    else window.setTimeout(() => goToSection(item.id), 60);
  };
  const isActive = (item: NavItem) => item.kind === 'page' && currentPath === item.path;

  return (
    <>
      <header
        className={`sticky top-0 z-50 w-full transition-all duration-300 ${
          isScrolled ? 'glass-nav' : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[4.5rem] flex items-center justify-between gap-4">
          {/* Brand Wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-lg p-1 cursor-pointer"
          >
            <BrandLogo
              size={36}
              compactOnMobile
              className="text-ink transition-transform duration-300 group-hover:-translate-y-0.5"
            />
          </a>

          {/* Desktop Links */}
          <nav
            aria-label="Main Navigation"
            className="hidden lg:flex items-center gap-7 text-[0.8125rem] font-semibold"
          >
            {NAV_ITEMS.map((link) => (
              <button
                key={link.label}
                onClick={() => go(link)}
                className={`relative py-1 transition-colors cursor-pointer whitespace-nowrap group ${
                  isActive(link) ? 'text-ink' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {link.label}
                <span
                  className={`absolute left-0 -bottom-0.5 h-[2px] rounded-full bg-[var(--accent)] transition-all duration-300 ${
                    isActive(link) ? 'w-full' : 'w-0 group-hover:w-full'
                  }`}
                />
              </button>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Auth session */}
            {user || profile ? (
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
                  onClick={logout}
                  title="Sign out"
                  className="p-2 rounded-full text-ink-faint hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-1.5">
                <button
                  onClick={() => navigate('/login')}
                  className="px-3.5 py-2 rounded-full text-xs font-bold text-ink-muted hover:text-ink transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Log In</span>
                </button>
                <button
                  onClick={() => navigate('/register')}
                  className="btn btn-ghost btn-sm"
                >
                  Register
                </button>
              </div>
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

            {/* Drawer trigger */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={isMobileMenuOpen}
              className="p-2.5 rounded-full surface-tint text-ink transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] hover:scale-105 active:scale-95 cursor-pointer"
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
                  <h3 className="text-ink">
                    <BrandLogo size={34} />
                  </h3>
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

              {/* Mobile-only auth shortcuts */}
              {!user && !profile && (
                <div className="grid grid-cols-2 gap-2.5 sm:hidden">
                  <button
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      navigate('/login');
                    }}
                    className="btn btn-ghost btn-sm w-full"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Log In</span>
                  </button>
                  <button
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      navigate('/register');
                    }}
                    className="btn btn-primary btn-sm w-full"
                  >
                    Register
                  </button>
                </div>
              )}

              {/* Pages & sections */}
              <div className="space-y-2.5">
                <div className="eyebrow">Explore TopQ</div>
                <div className="space-y-1.5">
                  {[...NAV_ITEMS.filter((i) => i.kind === 'page'), ...DRAWER_SECTIONS].map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.label}
                        onClick={() => go(item)}
                        className="w-full flex items-center justify-between p-3.5 rounded-2xl surface-tint hover:border-[var(--accent)] transition-all text-left group cursor-pointer"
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
                    );
                  })}
                  {(user || profile) && (
                    <button
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        navigate('/dashboard');
                      }}
                      className="w-full flex items-center justify-between p-3.5 rounded-2xl surface-tint hover:border-[var(--accent)] transition-all text-left group cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] text-accent flex items-center justify-center">
                          <LayoutDashboard className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-sm font-bold text-ink group-hover:text-accent transition-colors">Student Dashboard</div>
                          <div className="text-[10px] text-ink-faint font-medium">My enrolled cohorts &amp; labs</div>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-ink-faint group-hover:text-accent group-hover:translate-x-0.5 transition-all" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Drawer footer action */}
            <div className="pt-4 border-t hairline space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onOpenGuidance();
                }}
                className="btn btn-accent w-full"
              >
                <span>Get Guidance</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <div className="text-center text-[10px] text-ink-faint">
                Direct Mysore Campus (Saraswathipuram) &amp; Live Online Batches
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
