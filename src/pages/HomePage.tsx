/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - Main Landing Page
 * Orchestrates the ascent: hero on its own paper stage, then, then
 * rounded content bands with mountain "breather" gaps between them.
 */

import React, { Suspense, startTransition, useEffect, useState } from 'react';
import { HeroSection } from '../components/HeroSection';
import { lazyPage } from '../lib/lazyPage';

/**
 * Everything below the hero lives in its own chunk (pages/HomeSections.tsx), so
 * the hero's headline paints without waiting for the rest of the page's code.
 * The chunk is requested on the first render; client-side navigation to "/"
 * preloads it (App's preloadRoute), so the page then appears in one commit.
 */
export const HomeSections = lazyPage(() => import('./HomeSections').then((m) => m.HomeSections));

/** Keeps the space below the hero while the sections' chunk loads (no footer jump). */
const SectionsFallback = () => <div aria-busy="true" className="min-h-[200svh]" />;

/**
 * On the first page load the sections render once the hero's entrance has
 * played (or at the visitor's first scroll / tap / key press), so laying out
 * their large DOM doesn't stall the headline animation (LCP). Their code is
 * fetched straight away. Later visits to "/" (client-side) render at once.
 */
const SECTIONS_AFTER_MS = 1800;
let sectionsShown = false;

const useSectionsGate = () => {
  const [show, setShow] = useState(sectionsShown);
  useEffect(() => {
    if (show) {
      sectionsShown = true;
      return;
    }
    void HomeSections.preload().catch(() => {
      /* render anyway: Suspense retries the chunk */
    });
    const events = ['scroll', 'wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
    // a transition: React renders the sections in short slices (no long task
    // blocking taps), and Suspense keeps the placeholder until the chunk is in
    const go = () => startTransition(() => setShow(true));
    const t = window.setTimeout(go, SECTIONS_AFTER_MS);
    events.forEach((ev) => window.addEventListener(ev, go, { passive: true, once: true }));
    return () => {
      window.clearTimeout(t);
      events.forEach((ev) => window.removeEventListener(ev, go));
    };
  }, [show]);
  return show;
};

interface HomePageProps {
  onOpenGuidance: (trackName?: string) => void;
  onExploreTracks: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onOpenGuidance, onExploreTracks }) => {
  const showSections = useSectionsGate();
  return (
    <div>
      {/* Hero on its own paper stage */}
      <HeroSection onExploreTracks={onExploreTracks} />

      {showSections ? (
        <Suspense fallback={<SectionsFallback />}>
          <HomeSections onOpenGuidance={onOpenGuidance} />
        </Suspense>
      ) : (
        <SectionsFallback />
      )}
    </div>
  );
};
