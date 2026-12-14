/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * TOPq Academy - Main Application Entry
 * Features full client-side routing (/admin, /dashboard, /genai, /tracks, /curriculum, /aiimpact, /placementdesk, /login, /register),
 * high-performance 3D Mountain ascent engine, Supabase authentication, and Excel export.
 */

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { MountainBackground } from './components/MountainBackground';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { GuidanceModal } from './components/GuidanceModal';
import { WhatsAppButton } from './components/WhatsAppButton';
import { MountainScrollProgress } from './components/MountainScrollProgress';
import { SideDockNavigation } from './components/SideDockNavigation';

// Routing & Auth Providers
import { RouterProvider, useRouter } from './lib/router';
import { AuthProvider } from './context/AuthContext';
import { refreshScrollTriggers } from './lib/anim';
import { scrollToSection } from './lib/sectionNav';
import { initSmoothScroll } from './lib/smoothScroll';
import { whenIdle } from './lib/idle';
import { NOT_FOUND, isKnownRoute, resolveSeo } from './seo/routes';
import { applySeo } from './seo/applySeo';
import { COURSES, findCourse } from './data/courses';
import { findLegalPage } from './data/legal';
import { BLOG_INDEX, categoryFromPath, isBlogPath, slugFromPath } from './data/blog';
import { hydrateBlogFromPage, loadBlogIndex, loadBlogPost } from './lib/blogStore';
import { ABOUT, ADMISSIONS, CONTACT, COURSES_HUB, TRAINERS_PAGE } from './data/sitePages';
import { MASTERCLASS_PATH } from './data/masterclass';
import { initAnalytics, trackPageView } from './lib/analytics';

// Pages
import { HomePage, HomeSections } from './pages/HomePage';
import { lazyPage } from './lib/lazyPage';
// Secondary routes load on demand, so the home page doesn't download admin-only code
// (xlsx export, Supabase client, auth forms) on first visit.


const GenAIPage = lazyPage(() => import('./pages/GenAIPage').then((m) => m.GenAIPage));
const WeekendMasterclassPage = lazyPage(() =>
  import('./pages/WeekendMasterclassPage').then((m) => m.WeekendMasterclassPage)
);
const AIImpactPage = lazyPage(() => import('./pages/AIImpactPage').then((m) => m.AIImpactPage));
const PlacementDeskPage = lazyPage(() => import('./pages/PlacementDeskPage').then((m) => m.PlacementDeskPage));
const DashboardPage = lazyPage(() => import('./pages/DashboardPage').then((m) => m.DashboardPage));
const AdminPage = lazyPage(() => import('./pages/AdminPage').then((m) => m.AdminPage));
const LoginPage = lazyPage(() => import('./pages/LoginPage').then((m) => m.LoginPage));
const RegisterPage = lazyPage(() => import('./pages/RegisterPage').then((m) => m.RegisterPage));
const CoursePage = lazyPage(() => import('./pages/CoursePage').then((m) => m.CoursePage));
const LegalPage = lazyPage(() => import('./pages/LegalPage').then((m) => m.LegalPage));
// All blog views live in one chunk
const BlogIndexPage = lazyPage(() => import('./pages/BlogPage').then((m) => m.BlogIndexPage));
const BlogCategoryPage = lazyPage(() => import('./pages/BlogPage').then((m) => m.BlogCategoryPage));
const BlogPostPage = lazyPage(() => import('./pages/BlogPage').then((m) => m.BlogPostPage));

// Blog data embedded in a prerendered page is read before the first render,
// so a direct visit shows the article (and its metadata) without a loading state.
hydrateBlogFromPage();
const NotFoundPage = lazyPage(() => import('./pages/NotFoundPage').then((m) => m.NotFoundPage));
// About, Contact, Courses hub and the draft Fees & Admissions / Trainers pages share one chunk
const AboutPage = lazyPage(() => import('./pages/SitePages').then((m) => m.AboutPage));
const ContactPage = lazyPage(() => import('./pages/SitePages').then((m) => m.ContactPage));
const CoursesHubPage = lazyPage(() => import('./pages/SitePages').then((m) => m.CoursesHubPage));
const AdmissionsPage = lazyPage(() => import('./pages/SitePages').then((m) => m.AdmissionsPage));
const TrainersPage = lazyPage(() => import('./pages/SitePages').then((m) => m.TrainersPage));

/** Courses hub: once any course is visible. Fees & Admissions / Trainers: published, or the dev server. */
const coursesHubVisible = () => COURSES.some((c) => c.published || import.meta.env.DEV);
const admissionsVisible = () => ADMISSIONS.published || import.meta.env.DEV;
const trainersVisible = () => TRAINERS_PAGE.published || import.meta.env.DEV;

/** Courses that have a page here: published ones everywhere, drafts on the dev server only. */
const routableCourse = (path: string) => {
  const course = path.startsWith('/courses/') ? findCourse(path) : undefined;
  return course && (course.published || import.meta.env.DEV) ? course : undefined;
};

/** Privacy Policy / Terms: same rule as courses (drafts on the dev server only). */
const routableLegal = (path: string) => {
  const page = findLegalPage(path);
  return page && (page.published || import.meta.env.DEV) ? page : undefined;
};

/**
 * Blog: posts come from the database (published only; drafts are previewed in
 * /admin). Preloading a blog route also loads its data, so the page swaps in
 * complete instead of showing a loading state.
 */
const preloadBlog = (path: string): Promise<unknown> => {
  const slug = slugFromPath(path);
  return Promise.all([
    BlogIndexPage.preload(),
    loadBlogIndex(),
    slug && slug !== 'category' ? loadBlogPost(slug) : null,
  ]);
};

/** Loads the code for a route (paths are already normalized by the router). */
const preloadRoute = (path: string): Promise<unknown> | void => {
  if (path.startsWith('/admin')) return AdminPage.preload();
  switch (path) {
    case '/genai':
      return GenAIPage.preload();
    case MASTERCLASS_PATH:
      return WeekendMasterclassPage.preload();
    case '/aiimpact':
      return AIImpactPage.preload();
    case '/placementdesk':
      return PlacementDeskPage.preload();
    case '/dashboard':
      return DashboardPage.preload();
    case '/login':
      return LoginPage.preload();
    case '/register':
      return RegisterPage.preload();
    case ABOUT.path:
      return AboutPage.preload();
    case CONTACT.path:
      return ContactPage.preload();
    case COURSES_HUB.path:
      return coursesHubVisible() ? CoursesHubPage.preload() : NotFoundPage.preload();
    case ADMISSIONS.path:
      return admissionsVisible() ? AdmissionsPage.preload() : NotFoundPage.preload();
    case TRAINERS_PAGE.path:
      return trainersVisible() ? TrainersPage.preload() : NotFoundPage.preload();
    default:
      if (routableCourse(path)) return CoursePage.preload();
      if (routableLegal(path)) return LegalPage.preload();
      if (isBlogPath(path)) return preloadBlog(path);
      if (path !== '/') return NotFoundPage.preload();
      return HomeSections.preload();
  }
};

/** Holds the page's place while a chunk loads on a direct visit (no footer jump, no homepage). */
const RouteFallback = () => <div className="min-h-screen" aria-busy="true" />;

/** Saved theme choice ("light" | "dark"); written only when the visitor toggles. */
const THEME_KEY = 'topq-theme-choice';

function AppContent() {
  const { currentPath, navigate } = useRouter();

  // One smooth-scroll system for the whole site (Lenis driving GSAP ScrollTrigger).
  // Started at the first idle moment, so it never delays the first paint.
  useEffect(() => whenIdle(() => void initSmoothScroll(), { afterLoad: false, timeout: 1000 }), []);

  // Once the visit has settled, fetch the public pages' code in the background
  // so that moving between them is instant (private pages load on demand).
  useEffect(() => {
    const warm = () => {
      // Data Saver / 2G: don't spend the visitor's data on pages they may never open
      const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
      if (conn?.saveData || /(^|-)2g$/.test(conn?.effectiveType ?? '')) return;
      for (const p of ['/genai', MASTERCLASS_PATH, '/aiimpact', '/placementdesk', BLOG_INDEX.path, COURSES_HUB.path]) void Promise.resolve(preloadRoute(p)).catch(() => {});
      if (COURSES.some((c) => c.published || import.meta.env.DEV)) void CoursePage.preload().catch(() => {});
    };
    const t = window.setTimeout(() => {
      if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(warm, { timeout: 4000 });
      else warm();
    }, 3000);
    return () => window.clearTimeout(t);
  }, []);

  // Per-route title, description, robots, canonical and social tags; then the
  // GA4 page view (a no-op until a Measurement ID is set in src/data/analytics.ts)
  useEffect(() => {
    // Blog pages whose data hasn't arrived yet apply their own metadata once it does
    // (a prerendered page already carries the right tags until then).
    if (!isBlogPath(currentPath) || isKnownRoute(currentPath)) {
      const seo = resolveSeo(currentPath);
      // drafts are a 404 outside the dev server, so they get the not-found metadata too
      applySeo(seo.draft && !import.meta.env.DEV ? NOT_FOUND : seo);
    }
    initAnalytics(); // once; must run before the first page view
    trackPageView(currentPath);
  }, [currentPath]);

  // Theme state: dark by default; light only if the visitor chose it with the toggle.
  // (New storage key: the old one auto-saved "light" for every past visitor.)
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_KEY) !== 'light';
    } catch {
      return true;
    }
  });

  // Guidance modal state
  const [isGuidanceOpen, setIsGuidanceOpen] = useState(false);
  // Empty unless the dialog is opened from a specific course
  const [selectedTrack, setSelectedTrack] = useState('');

  // Sync theme with html class
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  // Scroll reveal animation observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );

    const elements = document.querySelectorAll('.reveal-on-scroll');
    elements.forEach((el) => observer.observe(el));

    // Recalculate GSAP ScrollTrigger positions after the new route renders
    refreshScrollTriggers();

    return () => observer.disconnect();
  }, [currentPath]);

  // Only an explicit toggle is remembered, so the dark default isn't overwritten on load.
  const toggleTheme = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(THEME_KEY, next ? 'dark' : 'light');
      } catch {
        /* storage unavailable: theme still switches for this visit */
      }
      return next;
    });
  }, []);

  const openGuidance = useCallback((trackName?: string) => {
    setSelectedTrack(trackName ?? '');
    setIsGuidanceOpen(true);
  }, []);

  const closeGuidance = useCallback(() => {
    setIsGuidanceOpen(false);
  }, []);

  const scrollToTracks = useCallback(() => {
    if (currentPath !== '/') {
      navigate('/genai');
    } else {
      scrollToSection('tracks');
    }
  }, [currentPath, navigate]);

  // Dedicated standalone Admin Console (Completely separate from public marketing layout)
  if (currentPath === '/admin' || currentPath === '/admin/' || currentPath.startsWith('/admin')) {
    return <Suspense fallback={<RouteFallback />}><AdminPage /></Suspense>;
  }

  const isHome = currentPath === '/' || currentPath === '';
  const isAuthPage = currentPath === '/login' || currentPath === '/register';

  // Render matching page according to URL
  const renderCurrentPage = () => {
    switch (currentPath) {
      case '/dashboard':
        return <DashboardPage />;
      case '/login':
        return <LoginPage />;
      case '/register':
        return <RegisterPage />;
      case '/genai':
      case '/tracks':
      case '/curriculum': // curriculum section was retired; keep old links landing on the programs page
        return <GenAIPage />;
      case MASTERCLASS_PATH:
        return <WeekendMasterclassPage />;
      case '/aiimpact':
        return <AIImpactPage />;
      case '/placementdesk':
      case '/placement':
        return <PlacementDeskPage />;
      case ABOUT.path:
        return <AboutPage onOpenGuidance={openGuidance} />;
      case CONTACT.path:
        return <ContactPage onOpenGuidance={openGuidance} />;
      case COURSES_HUB.path:
        if (coursesHubVisible()) return <CoursesHubPage onOpenGuidance={openGuidance} />;
        return <NotFoundPage />;
      case ADMISSIONS.path:
        if (admissionsVisible()) return <AdmissionsPage onOpenGuidance={openGuidance} />;
        return <NotFoundPage />;
      case TRAINERS_PAGE.path:
        if (trainersVisible()) return <TrainersPage onOpenGuidance={openGuidance} />;
        return <NotFoundPage />;
      default: {
        // Course landing pages: published ones everywhere, drafts on the dev server only
        const course = routableCourse(currentPath);
        if (course) {
          return <CoursePage key={course.slug} course={course} onOpenGuidance={openGuidance} />;
        }
        const legal = routableLegal(currentPath);
        if (legal) return <LegalPage key={legal.slug} page={legal} />;
        if (currentPath === BLOG_INDEX.path) return <BlogIndexPage onOpenGuidance={openGuidance} />;
        const blogCategory = categoryFromPath(currentPath);
        if (blogCategory) return <BlogCategoryPage key={blogCategory} slug={blogCategory} onOpenGuidance={openGuidance} />;
        const blogSlug = isBlogPath(currentPath) ? slugFromPath(currentPath) : '';
        if (blogSlug && blogSlug !== 'category') return <BlogPostPage key={blogSlug} slug={blogSlug} onOpenGuidance={openGuidance} />;
        // Any other path is unknown here (the server answers direct visits with 404.html)
        if (!isHome) return <NotFoundPage />;
        return (
          <HomePage
            onOpenGuidance={openGuidance}
            onExploreTracks={scrollToTracks}
          />
        );
      }
    }
  };

  return (
    <div className={`relative min-h-screen ${isAuthPage ? 'text-white' : 'text-slate-900 dark:text-slate-100'} selection:bg-orange-500/30 selection:text-orange-950 dark:selection:text-orange-50`}>
      {/* Mountain Ascent Scroll Progress Bar (Visible across content pages) */}
      <MountainScrollProgress />

      {/* Side-Docked Mountain Curriculum Navigation Dots (Only on Home Page) */}
      {isHome && <SideDockNavigation />}

      {/* Site-wide mountain: climber ascends with whole-page scroll, behind all content */}
      <MountainBackground isDark={isAuthPage ? true : isDark} />

      {/* Sticky Top Navigation Bar */}
      <Navbar
        isDark={isAuthPage ? true : isDark}
        onToggleTheme={toggleTheme}
        onOpenGuidance={openGuidance}
      />

      {/* Main Routed Page Content (keyed for enter transition) */}
      <main key={currentPath} className="relative z-10 page-enter">
        <Suspense fallback={<RouteFallback />}>{renderCurrentPage()}</Suspense>
      </main>

      {/* Footer */}
      <Footer
        onOpenGuidance={() => openGuidance()}
        onExploreTracks={scrollToTracks}
      />

      {/* Floating WhatsApp Assistance Button */}
      <WhatsAppButton />

      {/* 1-on-1 Guidance & Syllabus Download Modal */}
      <GuidanceModal
        isOpen={isGuidanceOpen}
        onClose={closeGuidance}
        defaultTrack={selectedTrack}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <RouterProvider preload={preloadRoute}>
        <AppContent />
      </RouterProvider>
    </AuthProvider>
  );
}
