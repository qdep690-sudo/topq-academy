/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * TopQ Academy - Main Application Entry
 * Features full client-side routing (/admin, /dashboard, /genai, /tracks, /curriculum, /aiimpact, /placementdesk, /login, /register),
 * high-performance 3D Mountain ascent engine, Supabase authentication, and Excel export.
 */

import React, { useState, useEffect, useCallback, lazy, Suspense } from 'react';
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

// Pages
import { HomePage } from './pages/HomePage';
// Secondary routes load on demand, so the home page doesn't download admin-only code
// (xlsx export, Supabase client, auth forms) on first visit.
const GenAIPage = lazy(() => import('./pages/GenAIPage').then((m) => ({ default: m.GenAIPage })));
const AIImpactPage = lazy(() => import('./pages/AIImpactPage').then((m) => ({ default: m.AIImpactPage })));
const PlacementDeskPage = lazy(() => import('./pages/PlacementDeskPage').then((m) => ({ default: m.PlacementDeskPage })));
const DashboardPage = lazy(() => import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));
const LoginPage = lazy(() => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('./pages/RegisterPage').then((m) => ({ default: m.RegisterPage })));

/** Saved theme choice ("light" | "dark"); written only when the visitor toggles. */
const THEME_KEY = 'topq-theme-choice';

function AppContent() {
  const { currentPath, navigate } = useRouter();

  // One smooth-scroll system for the whole site (Lenis driving GSAP ScrollTrigger)
  useEffect(() => {
    initSmoothScroll();
  }, []);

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
    return <Suspense fallback={null}><AdminPage /></Suspense>;
  }

  const isHome = currentPath === '/' || currentPath === '';
  const isAuthPage = currentPath === '/login' || currentPath === '/register';

  // Render matching page according to URL
  const renderCurrentPage = () => {
    switch (currentPath) {
      case '/admin':
      case '/admin/':
        return <Suspense fallback={null}><AdminPage /></Suspense>;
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
      case '/aiimpact':
        return <AIImpactPage />;
      case '/placementdesk':
      case '/placement':
        return <PlacementDeskPage />;
      default:
        return (
          <HomePage
            onOpenGuidance={openGuidance}
            onExploreTracks={scrollToTracks}
          />
        );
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
        <Suspense fallback={null}>{renderCurrentPage()}</Suspense>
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
      <RouterProvider>
        <AppContent />
      </RouterProvider>
    </AuthProvider>
  );
}
