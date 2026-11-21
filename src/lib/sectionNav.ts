/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - homepage section navigation
 * Scrolls to a homepage section from anywhere: on "/" it scrolls directly;
 * elsewhere it routes home first and scrolls once the section has rendered.
 * A smooth scroll can be interrupted while a freshly rendered page is still
 * settling (entrance animations, ScrollTrigger refresh), so the landing spot
 * is verified and corrected.
 */

import { useCallback } from 'react';
import { useRouter } from './router';
import { scrollToElement, scrollToY } from './smoothScroll';

export const scrollToSection = (id: string): boolean => {
  const el = document.getElementById(id);
  if (!el) return false;
  scrollToElement(el);
  return true;
};

/** Home from anywhere: other pages route to "/", the homepage scrolls back to the top. */
export const useGoHome = () => {
  const { currentPath, navigate } = useRouter();
  return useCallback(() => {
    if (currentPath === '/') scrollToY(0);
    else navigate('/');
  }, [currentPath, navigate]);
};

/** Scrolls to a section on `path` (the homepage by default), routing there first if needed. */
export const useGoToSection = () => {
  const { currentPath, navigate } = useRouter();
  return useCallback(
    (id: string, path = '/') => {
      if (currentPath === path) {
        scrollToSection(id);
        return;
      }
      // the current page may have its own section with the same id (e.g. #placement);
      // wait for the new page's copy, not the one about to unmount
      const stale = document.getElementById(id);
      navigate(path);
      let tries = 0;
      const attempt = () => {
        const el = document.getElementById(id);
        if (el && el !== stale && el.isConnected) {
          // give the new page a moment to lay out before scrolling
          window.setTimeout(() => scrollToSection(id), 250);
          return;
        }
        if (tries++ < 60) requestAnimationFrame(attempt);
      };
      requestAnimationFrame(attempt);
    },
    [currentPath, navigate]
  );
};
