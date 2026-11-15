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

const NAV_OFFSET = 80;

const targetTop = (el: HTMLElement) => el.getBoundingClientRect().top + window.scrollY - NAV_OFFSET;

export const scrollToSection = (id: string): boolean => {
  const el = document.getElementById(id);
  if (!el) return false;
  window.scrollTo({ top: targetTop(el), behavior: 'smooth' });
  // verify, then snap if the smooth scroll was cut short
  window.setTimeout(() => {
    const off = el.getBoundingClientRect().top - NAV_OFFSET;
    if (Math.abs(off) > 24) window.scrollTo({ top: targetTop(el), behavior: 'instant' as ScrollBehavior });
  }, 1100);
  return true;
};

export const useGoToSection = () => {
  const { currentPath, navigate } = useRouter();
  return useCallback(
    (id: string) => {
      if (currentPath === '/') {
        scrollToSection(id);
        return;
      }
      navigate('/');
      let tries = 0;
      const attempt = () => {
        if (document.getElementById(id)) {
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
