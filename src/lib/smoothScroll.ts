/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - smooth scrolling (Lenis) wired into GSAP
 * One scroll system for the whole site: Lenis eases wheel scrolling, GSAP's
 * ticker drives Lenis, and every Lenis frame updates ScrollTrigger, so pinned
 * and scrubbed timelines stay in sync with the eased position.
 * Touch devices and reduced-motion users keep native scrolling.
 * All programmatic scrolling goes through scrollToY() so it never fights Lenis.
 * Lenis is fetched on demand (App starts it once the main thread is idle), so
 * it stays out of the entry bundle; until then scrolling is native.
 */

import type Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap, ScrollTrigger, prefersReducedMotion } from './anim';

let lenis: Lenis | null = null;
let starting: Promise<Lenis | null> | null = null;

export const initSmoothScroll = (): Promise<Lenis | null> => {
  if (lenis || typeof window === 'undefined') return Promise.resolve(lenis);
  if (prefersReducedMotion() || window.matchMedia('(pointer: coarse)').matches) return Promise.resolve(null);

  starting ??= import('lenis').then(
    ({ default: LenisCtor }) => {
      lenis = new LenisCtor({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1 });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis?.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
      return lenis;
    },
    () => {
      starting = null; // network error: native scrolling keeps working, a later call can retry
      return null;
    }
  );
  return starting;
};

export const getLenis = () => lenis;

/** Scroll the page to `y`; smooth by default, `immediate` jumps straight there. */
export const scrollToY = (y: number, opts: { immediate?: boolean } = {}) => {
  if (lenis) {
    // re-measure first: after a route change the page height (and Lenis's scroll limit) has changed
    lenis.resize();
    lenis.scrollTo(y, opts.immediate ? { immediate: true, force: true } : { duration: 1.4, force: true });
  } else {
    window.scrollTo({ top: y, behavior: (opts.immediate ? 'instant' : 'smooth') as ScrollBehavior });
  }
};

/** Height kept clear for the sticky navbar when scrolling to a section. */
export const NAV_OFFSET = 80;

const targetTop = (el: HTMLElement) => el.getBoundingClientRect().top + window.scrollY - NAV_OFFSET;

/**
 * Smooth-scroll so `el` sits just below the navbar. A freshly rendered page can
 * still shift while the scroll runs (entrance animations, ScrollTrigger
 * refresh, long journeys through pinned sections), so once the scroll has
 * settled the landing spot is verified and corrected.
 */
export const scrollToElement = (el: HTMLElement) => {
  scrollToY(targetTop(el));
  let last = window.scrollY;
  let moved = false;
  let still = 0;
  let frames = 0;
  const settle = () => {
    const y = window.scrollY;
    if (Math.abs(y - last) >= 1) {
      moved = true;
      still = 0;
    } else {
      still++;
    }
    last = y;
    frames++;
    const settled = (moved || frames > 30) && still >= 8;
    if (settled || frames > 360) {
      const off = el.getBoundingClientRect().top - NAV_OFFSET;
      if (Math.abs(off) > 24) scrollToY(targetTop(el), { immediate: true });
      return;
    }
    requestAnimationFrame(settle);
  };
  requestAnimationFrame(settle);
};
