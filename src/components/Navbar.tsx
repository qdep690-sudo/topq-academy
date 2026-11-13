/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - Navbar Component
 * Editorial floating navigation:
 * - Brand wordmark, desktop links, theme switch, auth session, primary CTA
 * - Elevates to a raised surface once the page is scrolled
 * - Full-height drawer with vertical page navigation and course catalog
 *   ("Explore" buttons scroll to the bottom application form)
 */

import React, { useState, useEffect } from 'react';
import {
  Sun,
  Moon,
  ArrowRight,
  Menu,
  X,
  Bot,
  Layers,
  Database,
  Code2,
  BookOpen,
  ChevronRight,
  Sparkles,
  Award,
  Send,
  LogIn,
  LogOut,
  LayoutDashboard,
} from 'lucide-react';
import { useRouter } from '../lib/router';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenGuidance: (trackName?: string) => void;
}

// Course catalog surfaced in the drawer
interface CourseCatalogItem {
  id: string;
  name: string;
  duration: string;
  level: string;
  icon: React.ElementType;
  accent: string;
  accentBg: string;
  highlights: string[];
}

const COURSES_CATALOG: CourseCatalogItem[] = [
  {
    id: 'genai-llm',
    name: 'Generative AI & LLMs',
    duration: '16 Weeks',
    level: 'Beginner to Advanced',
    icon: Bot,
    accent: '#FF6A13',
    accentBg: 'rgba(255, 106, 19, 0.12)',
    highlights: ['Prompt Engineering & Reasoning', 'PEFT LoRA Fine-Tuning', 'vLLM High-Throughput'],
  },
  {
    id: 'multi-agent',
    name: 'Autonomous AI Agents & Workflows',
    duration: '16 Weeks',
    level: 'Intermediate to Advanced',
    icon: Layers,
    accent: '#F59E0B',
    accentBg: 'rgba(245, 158, 11, 0.12)',
    highlights: ['LangGraph State Graphs', 'Persistent Checkpointers', 'Human-in-the-Loop Gates'],
  },
  {
    id: 'enterprise-rag',
    name: 'Enterprise RAG & Production LLMOps',
    duration: '12 Weeks',
    level: 'Intermediate',
    icon: Database,
    accent: '#EA580C',
    accentBg: 'rgba(234, 88, 12, 0.12)',
    highlights: ['Qdrant Hybrid Search (Dense+BM25)', 'Cohere Rerank 3', 'LangSmith Tracing & Guardrails'],
  },
  {
    id: 'fullstack-cloud',
    name: 'Full Stack Cloud Engineering',
    duration: '14 Weeks',
    level: 'All Levels',
    icon: Code2,
    accent: '#A8A29E',
    accentBg: 'rgba(168, 162, 158, 0.16)',
    highlights: ['React & Next.js 15', 'Node.js & FastAPIs', 'Docker Microservices'],
  },
  {
    id: 'data-science',
    name: 'Data Science & Machine Learning',
    duration: '12 Weeks',
    level: 'Foundational to Applied',
    icon: BookOpen,
    accent: '#CA8A04',
    accentBg: 'rgba(202, 138, 4, 0.13)',
    highlights: ['PyTorch Neural Networks', 'Feature Stores & Pipeline CI/CD', 'Statistical Inference'],
  },
];

const PAGE_LINKS = [
  { path: '/genai', label: 'Gen AI Tracks', icon: Layers, tag: 'Dedicated Pathways & Swarms' },
  { path: '/curriculum', label: '16-Week Curriculum', icon: BookOpen, tag: 'Production Syllabus & Modules' },
  { path: '/aiimpact', label: 'AI Impact', icon: Sparkles, tag: 'Market Signals & Research' },
  { path: '/placementdesk', label: 'Placement Desk', icon: Award, tag: '500+ Hiring Partners & Mock Desks' },
  { path: '/dashboard', label: 'Student Dashboard', icon: LayoutDashboard, tag: 'My Enrolled Cohorts & Labs' },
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

  // Scroll to the bottom application form and focus the name input
  const handleExploreToBottomForm = () => {
    setIsMobileMenuOpen(false);
    setTimeout(() => {
      const element = document.getElementById('contact');
      if (element) {
        const offsetPosition =
          element.getBoundingClientRect().top + window.pageYOffset - 80;
        window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
        setTimeout(() => {
          const input = document.getElementById('contact-name-input');
          if (input) input.focus();
        }, 650);
      }
    }, 120);
  };

  const desktopLinks = [
    { path: '/genai', label: 'Gen AI Tracks' },
    { path: '/curriculum', label: 'Curriculum' },
    { path: '/aiimpact', label: 'AI Impact' },
    { path: '/placementdesk', label: 'Placement Desk' },
  ];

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
            {desktopLinks.map((link) => (
              <button
                key={link.path}
                onClick={() => navigate(link.path)}
                className={`relative py-1 transition-colors cursor-pointer whitespace-nowrap group ${
                  currentPath === link.path ? 'text-ink' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {link.label}
                <span
                  className={`absolute left-0 -bottom-0.5 h-[2px] rounded-full bg-[var(--accent)] transition-all duration-300 ${
                    currentPath === link.path ? 'w-full' : 'w-0 group-hover:w-full'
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
              aria-label="Open navigation and course directory"
              aria-expanded={isMobileMenuOpen}
              className="p-2.5 rounded-full surface-tint text-ink transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] hover:scale-105 active:scale-95 cursor-pointer"
              title="Open Navigation & Course Directory"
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
          aria-label="Navigation & Course Sections Menu"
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
                    Curriculum &amp; Admissions Menu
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

              {/* Page navigation */}
              <div className="space-y-2.5">
                <div className="eyebrow">Curriculum &amp; Navigation Pages</div>

                <div className="space-y-1.5">
                  {PAGE_LINKS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.path}
                        onClick={() => {
                          setIsMobileMenuOpen(false);
                          navigate(item.path);
                        }}
                        className="w-full flex items-center justify-between p-3.5 rounded-2xl surface-tint hover:border-[var(--accent)] transition-all text-left group cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] text-accent flex items-center justify-center">
                            <Icon className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-sm font-bold text-ink group-hover:text-accent transition-colors">
                              {item.label}
                            </div>
                            <div className="text-[10px] text-ink-faint font-medium">
                              {item.tag} ({item.path})
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-ink-faint group-hover:text-accent group-hover:translate-x-0.5 transition-all" />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Course catalog */}
              <div className="space-y-3 pt-2 border-t hairline">
                <div className="flex items-center justify-between pt-3">
                  <div className="eyebrow">Courses &amp; Specializations</div>
                  <span className="text-[10px] text-accent font-bold font-mono uppercase tracking-wider">
                    Click Explore to Apply
                  </span>
                </div>

                <div className="space-y-2.5">
                  {COURSES_CATALOG.map((course) => {
                    const Icon = course.icon;
                    return (
                      <div
                        key={course.id}
                        className="surface-card rounded-2xl p-4 transition-all text-left space-y-3 group hover:border-[var(--accent)]"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <div
                              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                              style={{ backgroundColor: course.accentBg, color: course.accent }}
                            >
                              <Icon className="w-4 h-4" />
                            </div>
                            <div>
                              <h4 className="text-[0.8125rem] font-bold text-ink group-hover:text-accent transition-colors">
                                {course.name}
                              </h4>
                              <div className="text-[10px] text-ink-faint font-mono">
                                {course.duration} · {course.level}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-1">
                          {course.highlights.slice(0, 2).map((h, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 rounded-md surface-tint text-[9px] font-mono font-medium text-ink-muted"
                            >
                              {h}
                            </span>
                          ))}
                        </div>

                        <div className="pt-2.5 border-t hairline flex items-center justify-between">
                          <span className="text-[10px] text-ink-faint">
                            1:1 Faculty Mentorship
                          </span>
                          <button
                            type="button"
                            onClick={handleExploreToBottomForm}
                            className="btn btn-primary btn-sm !px-3.5 !py-1.5 !text-[11px]"
                          >
                            <span>Explore</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Drawer footer action */}
            <div className="pt-4 border-t hairline space-y-2.5">
              <button
                type="button"
                onClick={handleExploreToBottomForm}
                className="btn btn-accent w-full"
              >
                <span>Explore All &amp; Fill Consultation Form</span>
                <Send className="w-4 h-4" />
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
