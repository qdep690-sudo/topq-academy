/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - Client-Side SPA Router
 * Zero-dependency routing on the History API (pushState / popstate).
 *
 * A route change runs in this order, so the visitor never sees the previous
 * page jump to its top, a blank page, or the homepage in between:
 *   1. the URL updates at once (pushState) and the current page fades out;
 *   2. meanwhile the destination's code is preloaded (lazy chunks);
 *   3. only then does React swap the page in one synchronous commit, with the
 *      scroll reset (or the saved Back/Forward position) applied in the same
 *      frame, while the content is invisible;
 *   4. the new page fades in with a small upward move (.page-enter in index.css).
 * A slow chunk shows a thin brand-coloured progress bar instead of a blank screen.
 */

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { scrollToY } from './smoothScroll';

interface RouterContextType {
  currentPath: string;
  navigate: (path: string) => void;
  isPending: boolean;
  /** Fetch a route's code ahead of time (link hover/focus). */
  prefetch: (path: string) => void;
}

const RouterContext = createContext<RouterContextType>({
  currentPath: '/',
  navigate: () => {},
  isPending: false,
  prefetch: () => {},
});

/** Old URLs that render another page (vercel.json redirects these permanently too). */
const PATH_ALIASES: Record<string, string> = {
  '/tracks': '/genai',
  '/curriculum': '/genai',
  '/placement': '/placementdesk',
};

/** Route key for a URL or href: no query/hash, lower case, no trailing slash, aliases resolved. */
export const normalizePath = (rawPath: string) => {
  let p = rawPath.split(/[?#]/)[0].toLowerCase().trim();
  while (p.length > 1 && p.endsWith('/')) {
    p = p.slice(0, -1);
  }
  p = p || '/';
  return PATH_ALIASES[p] ?? p;
};

/** Fade-out time of the current page; kept in step with `.route-leaving` in index.css. */
const LEAVE_MS = 160;
/** A chunk that takes longer than this shows the progress bar. */
const PROGRESS_DELAY_MS = 250;
const NAV_OFFSET = 80;

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));
const newKey = () => Math.random().toString(36).slice(2, 10);
const entryKey = (state: unknown): string | null =>
  state && typeof state === 'object' && typeof (state as { topqKey?: unknown }).topqKey === 'string'
    ? (state as { topqKey: string }).topqKey
    : null;

/** Scroll to the element with this id once it exists (new pages render a moment after the commit). */
const scrollToHash = (hash: string) => {
  const id = decodeURIComponent(hash.replace(/^#/, ''));
  if (!id) return;
  let tries = 0;
  const attempt = () => {
    const el = document.getElementById(id);
    if (el) {
      scrollToY(el.getBoundingClientRect().top + window.scrollY - NAV_OFFSET);
      return;
    }
    if (tries++ < 60) requestAnimationFrame(attempt);
  };
  requestAnimationFrame(attempt);
};

/** Jump to a saved position, then re-apply once ScrollTrigger has re-measured pinned sections. */
const restoreScroll = (y: number) => {
  scrollToY(y, { immediate: true });
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      if (Math.abs(window.scrollY - y) > 2) scrollToY(y, { immediate: true });
    })
  );
};

interface RouterProviderProps {
  children: React.ReactNode;
  /** Loads the code for a route before it is shown (lazy page chunks). */
  preload?: (path: string) => Promise<unknown> | void;
}

export const RouterProvider: React.FC<RouterProviderProps> = ({ children, preload }) => {
  const [currentPath, setCurrentPath] = useState<string>(() =>
    typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/'
  );
  const [isPending, setIsPending] = useState(false);

  const pathRef = useRef(currentPath);
  pathRef.current = currentPath;
  const preloadRef = useRef(preload);
  preloadRef.current = preload;
  /** Latest navigation wins: an older one that is still loading is dropped. */
  const navId = useRef(0);
  /** Scroll position of each history entry, for Back / Forward. */
  const positions = useRef(new Map<string, number>());
  const keyRef = useRef('');

  // Tag the first history entry and take over scroll restoration from the browser
  // (its automatic restore fights Lenis and fires before the new page exists).
  useEffect(() => {
    keyRef.current = entryKey(window.history.state) ?? newKey();
    window.history.replaceState({ ...(window.history.state ?? {}), topqKey: keyRef.current }, '');
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
  }, []);

  /** Fade out, load, swap, reset scroll. `restoreY` = Back/Forward position. */
  const transitionTo = useCallback(async (target: string, hash: string, restoreY: number | null) => {
    const id = ++navId.current;
    const root = document.documentElement;
    const animate = !reducedMotion();

    setIsPending(true);
    if (animate) root.classList.add('route-leaving');
    const progressTimer = window.setTimeout(() => root.classList.add('route-loading'), PROGRESS_DELAY_MS);

    try {
      await Promise.all([
        Promise.resolve(preloadRef.current?.(target)).catch(() => {
          /* chunk failed: render anyway, Suspense shows the page once it loads */
        }),
        animate ? wait(LEAVE_MS) : null,
      ]);
    } finally {
      window.clearTimeout(progressTimer);
    }
    if (id !== navId.current) return; // superseded by a newer click / Back press

    // One synchronous commit: the old page is gone and the new one is in place
    // before the browser paints, so nothing in between is ever visible.
    flushSync(() => setCurrentPath(target));
    root.classList.remove('route-leaving', 'route-loading');
    setIsPending(false);

    if (restoreY !== null) restoreScroll(restoreY);
    else scrollToY(0, { immediate: true });
    if (hash) scrollToHash(hash);
  }, []);

  // Browser Back / Forward
  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      positions.current.set(keyRef.current, window.scrollY);
      const key = entryKey(e.state);
      keyRef.current = key ?? newKey();
      if (!key) window.history.replaceState({ ...(e.state ?? {}), topqKey: keyRef.current }, '');

      const target = normalizePath(window.location.pathname);
      if (target === pathRef.current) {
        // same page, different #section
        if (window.location.hash) scrollToHash(window.location.hash);
        return;
      }
      void transitionTo(target, '', positions.current.get(keyRef.current) ?? 0);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [transitionTo]);

  const navigate = useCallback(
    (path: string) => {
      const target = normalizePath(path);
      const hashIndex = path.indexOf('#');
      const hash = hashIndex >= 0 ? path.slice(hashIndex) : '';

      if (target === pathRef.current) {
        // Already here (or clicked back to this page while it was fading out):
        // cancel any navigation in flight and scroll within the page instead.
        if (isPending) {
          navId.current++;
          document.documentElement.classList.remove('route-leaving', 'route-loading');
          setIsPending(false);
        }
        if (hash) scrollToHash(hash);
        else scrollToY(0);
        if (normalizePath(window.location.pathname) !== target) {
          window.history.replaceState(window.history.state, '', target + hash);
        }
        return;
      }

      // Remember where the visitor was on this page, then add the new entry
      positions.current.set(keyRef.current, window.scrollY);
      keyRef.current = newKey();
      window.history.pushState({ topqKey: keyRef.current }, '', target + hash);
      void transitionTo(target, hash, null);
    },
    [transitionTo, isPending]
  );

  const prefetch = useCallback((path: string) => {
    void Promise.resolve(preloadRef.current?.(normalizePath(path))).catch(() => {});
  }, []);

  const value = useMemo(
    () => ({ currentPath, navigate, isPending, prefetch }),
    [currentPath, navigate, isPending, prefetch]
  );

  return (
    <RouterContext.Provider value={value}>
      <div className="route-progress" aria-hidden="true" />
      {children}
    </RouterContext.Provider>
  );
};

export const useRouter = () => useContext(RouterContext);

export interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  children: React.ReactNode;
  className?: string;
}

const isInternal = (href: string) => href.startsWith('/') && !href.startsWith('//');

export const Link: React.FC<LinkProps> = ({ href, children, className, onClick, onMouseEnter, onFocus, ...props }) => {
  const { navigate, prefetch } = useRouter();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onClick) onClick(e);
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      !isInternal(href) ||
      (props.target && props.target !== '_self') ||
      props.download !== undefined
    ) {
      return; // new tab, download or external site: let the browser handle it
    }
    e.preventDefault();
    navigate(href);
  };

  // Start fetching the destination's code as soon as the visitor shows intent
  const warm = () => {
    if (isInternal(href)) prefetch(href);
  };

  return (
    <a
      href={href}
      onClick={handleClick}
      onMouseEnter={(e) => {
        onMouseEnter?.(e);
        warm();
      }}
      onFocus={(e) => {
        onFocus?.(e);
        warm();
      }}
      className={className}
      {...props}
    >
      {children}
    </a>
  );
};

