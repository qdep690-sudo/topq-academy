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
 */

import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap, ScrollTrigger, prefersReducedMotion } from './anim';

let lenis: Lenis | null = null;

export const initSmoothScroll = (): Lenis | null => {
  if (lenis || typeof window === 'undefined') return lenis;
  if (prefersReducedMotion() || window.matchMedia('(pointer: coarse)').matches) return null;

  lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis?.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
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
