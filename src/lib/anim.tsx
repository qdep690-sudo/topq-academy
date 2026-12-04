/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - Reusable GSAP animation primitives
 * - <Reveal>      scroll-triggered entrance (fade/rise), optional child stagger
 * - <SplitWords>  editorial word-by-word headline reveal
 * - <Counter>     count-up statistic when scrolled into view
 * - useParallax   subtle scroll-linked drift for ornaments
 *
 * All primitives respect prefers-reduced-motion and clean up their
 * tweens / ScrollTriggers on unmount (safe across SPA route changes).
 * Reveal and SplitWords start hidden via CSS ([data-reveal] in index.css) and
 * build their tween only when they reach the trigger line (whenInView).
 */

import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

// Mobile browsers resize the viewport when the URL bar shows/hides; refreshing
// pinned sections on that would make the page jump mid-scroll.
ScrollTrigger.config({ ignoreMobileResize: true });

export const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Refresh trigger positions after a route change settles. */
export const refreshScrollTriggers = () => {
  requestAnimationFrame(() => ScrollTrigger.refresh());
};

export { gsap, ScrollTrigger, MotionPathPlugin };

/* ------------------------------------------------------------------ */
/* Entrance scheduling                                                 */
/* ------------------------------------------------------------------ */

/*
 * <Reveal> and <SplitWords> used to create their tween + a ScrollTrigger on
 * mount. GSAP reads each target's computed style to do that, so a page with
 * dozens of reveals forced dozens of full style recalculations in one commit
 * (~1 s on a mid-range phone). Now an element starts hidden by CSS
 * ([data-reveal] rules in index.css) and its tween is created only when it
 * reaches the trigger line, via one shared IntersectionObserver per line.
 * Same trigger positions, same motion, much less work up front.
 */

interface PendingEntrance {
  el: Element;
  /** trigger line, % of the viewport height from the top ("top 86%" → 86) */
  at: number;
  run: () => void;
}

const pendingEntrances = new Set<PendingEntrance>();
const pendingByEl = new Map<Element, PendingEntrance[]>();
const entranceObservers = new Map<number, IntersectionObserver>();
let sweepTimer = 0;

/** "top 86%" → 86. Only the "top N%" form is used by these primitives. */
const triggerLine = (start: string) => {
  const m = /^top\s+(-?\d+(?:\.\d+)?)%$/.exec(start.trim());
  return m ? +m[1] : 86;
};

const fireEntrance = (p: PendingEntrance) => {
  if (!pendingEntrances.delete(p)) return;
  const list = pendingByEl.get(p.el)?.filter((q) => q !== p) ?? [];
  if (list.length) pendingByEl.set(p.el, list);
  else {
    pendingByEl.delete(p.el);
    entranceObservers.get(p.at)?.unobserve(p.el);
  }
  if (!pendingEntrances.size) window.removeEventListener('scroll', onScrollSweep);
  p.run();
};

/** Elements the visitor jumped past (a programmatic jump never intersects them) play once scrolling stops. */
const sweep = () => {
  const vh = window.innerHeight;
  for (const p of [...pendingEntrances]) {
    if (p.el.getBoundingClientRect().top < (vh * p.at) / 100) fireEntrance(p);
  }
};
function onScrollSweep() {
  window.clearTimeout(sweepTimer);
  sweepTimer = window.setTimeout(sweep, 150);
}

const observerFor = (at: number) => {
  let io = entranceObservers.get(at);
  if (!io) {
    io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          // past the line: on screen below it, or already scrolled above the viewport
          if (!e.isIntersecting && e.boundingClientRect.bottom > 0) continue;
          for (const p of pendingByEl.get(e.target) ?? []) if (p.at === at) fireEntrance(p);
        }
      },
      // vertical line only (like ScrollTrigger): items off to the side still count
      { rootMargin: `0px 100000px ${at - 100}% 100000px` }
    );
    entranceObservers.set(at, io);
  }
  return io;
};

/** Runs `run` once `el`'s top passes the `start` line ("top N%"). Returns a cancel function. */
export const whenInView = (el: Element, start: string, run: () => void): (() => void) => {
  const p: PendingEntrance = { el, at: triggerLine(start), run };
  pendingEntrances.add(p);
  pendingByEl.set(el, [...(pendingByEl.get(el) ?? []), p]);
  if (pendingEntrances.size === 1) window.addEventListener('scroll', onScrollSweep, { passive: true });
  observerFor(p.at).observe(el);
  return () => {
    if (!pendingEntrances.has(p)) return;
    pendingEntrances.delete(p);
    const list = pendingByEl.get(el)?.filter((q) => q !== p) ?? [];
    if (list.length) pendingByEl.set(el, list);
    else {
      pendingByEl.delete(el);
      entranceObservers.get(p.at)?.unobserve(el);
    }
    if (!pendingEntrances.size) window.removeEventListener('scroll', onScrollSweep);
  };
};

/**
 * Builds a section's scroll animations (gsap + ScrollTrigger) only once the
 * section comes within ~1.5 screens of the viewport, inside a gsap.context
 * scoped to `el`. Every ScrollTrigger forces a full-page layout when it is
 * created, so creating them all while the homepage mounts blocked slow phones
 * for seconds; this spreads them out. Not for pinned sections: a late pin
 * would change the page height under the visitor. Returns the cleanup.
 */
export const whenNear = (el: Element, setup: () => void, margin = '150% 0px'): (() => void) => {
  let ctx: gsap.Context | null = null;
  const io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      ctx = gsap.context(setup, el);
    },
    { rootMargin: margin }
  );
  io.observe(el);
  return () => {
    io.disconnect();
    ctx?.revert();
  };
};

/* ------------------------------------------------------------------ */
/* <Reveal>                                                            */
/* ------------------------------------------------------------------ */

interface RevealProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  as?: keyof React.JSX.IntrinsicElements;
  /** Vertical travel in px (default 28) */
  y?: number;
  /** Delay in seconds once triggered */
  delay?: number;
  /** Stagger direct children instead of animating the wrapper as one */
  stagger?: number;
  /** ScrollTrigger start position (default 'top 86%') */
  start?: string;
  duration?: number;
}

export const Reveal: React.FC<RevealProps> = ({
  children,
  as: Tag = 'div',
  y = 28,
  delay = 0,
  stagger,
  start = 'top 86%',
  duration = 0.9,
  ...rest
}) => {
  const ref = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    // hidden by CSS ([data-reveal]) until it reaches the trigger line, then animated in
    const ctx = gsap.context(() => {}, el);
    const cancel = whenInView(el, start, () => {
      const targets: gsap.TweenTarget = stagger != null ? Array.from(el.children) : el;
      ctx.add(() => {
        gsap.fromTo(
          targets,
          { autoAlpha: 0, y },
          {
            autoAlpha: 1,
            y: 0,
            duration,
            delay,
            ease: 'power3.out',
            stagger: stagger ?? 0,
            clearProps: 'transform',
          }
        );
      });
    });

    return () => {
      cancel();
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const Comp = Tag as React.ElementType;
  return (
    <Comp ref={ref} data-reveal={stagger != null ? 'children' : 'self'} {...rest}>
      {children}
    </Comp>
  );
};

/* ------------------------------------------------------------------ */
/* <SplitWords>                                                        */
/* ------------------------------------------------------------------ */

interface SplitWordsProps {
  /** Plain text to split; use <SplitWords> per line for multi-line control */
  text: string;
  className?: string;
  /** className applied to individual word spans (e.g. gradient on some) */
  wordClassName?: (word: string, index: number) => string | undefined;
  as?: keyof React.JSX.IntrinsicElements;
  delay?: number;
  start?: string;
  /**
   * Where each word starts, as % of its height below its mask (default 115 =
   * fully hidden). A word that first paints fully masked has no visible area,
   * so the browser never counts it for LCP; the homepage headline starts
   * partly inside the mask so it does.
   */
  fromYPercent?: number;
}

export const SplitWords: React.FC<SplitWordsProps> = ({
  text,
  className,
  wordClassName,
  as: Tag = 'span',
  delay = 0,
  start = 'top 88%',
  fromYPercent = 115,
}) => {
  const ref = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    // words are hidden by CSS ([data-reveal="words"]) until the line reaches the trigger
    const ctx = gsap.context(() => {}, el);
    const cancel = whenInView(el, start, () => {
      const words = el.querySelectorAll<HTMLElement>('[data-word]');
      ctx.add(() => {
        gsap.fromTo(
          words,
          { yPercent: fromYPercent, autoAlpha: 0 },
          {
            yPercent: 0,
            autoAlpha: 1,
            duration: 0.85,
            delay,
            ease: 'power4.out',
            stagger: 0.05,
          }
        );
      });
    });

    return () => {
      cancel();
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  const Comp = Tag as React.ElementType;
  const words = text.split(' ');

  return (
    // One copy of the text: the animated words themselves (with their spaces), so
    // search engines and screen readers read the heading once, not twice.
    <Comp ref={ref} className={className} data-reveal="words">
      {words.map((word, i) => (
        <span
          key={i}
          className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]"
        >
          <span data-word className={`inline-block ${wordClassName?.(word, i) ?? ''}`}>
            {word}
            {i < words.length - 1 ? ' ' : ''}
          </span>
        </span>
      ))}
    </Comp>
  );
};

/* ------------------------------------------------------------------ */
/* <Counter>                                                           */
/* ------------------------------------------------------------------ */

interface CounterProps {
  /** Final numeric value */
  to: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  duration?: number;
  className?: string;
  /** Format with Indian locale separators (default true) */
  locale?: boolean;
}

export const Counter: React.FC<CounterProps> = ({
  to,
  prefix = '',
  suffix = '',
  decimals = 0,
  duration = 1.8,
  className,
  locale = true,
}) => {
  const ref = useRef<HTMLSpanElement | null>(null);

  const format = (v: number) => {
    const fixed = v.toFixed(decimals);
    const num = locale
      ? Number(fixed).toLocaleString('en-IN', {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        })
      : fixed;
    return `${prefix}${num}${suffix}`;
  };

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (prefersReducedMotion()) {
      el.textContent = format(to);
      return;
    }

    const proxy = { v: 0 };
    const ctx = gsap.context(() => {
      gsap.to(proxy, {
        v: to,
        duration,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        onUpdate: () => {
          el.textContent = format(proxy.v);
        },
      });
    }, el);

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [to, prefix, suffix, decimals]);

  return (
    <span ref={ref} className={className}>
      {format(0)}
    </span>
  );
};

/* ------------------------------------------------------------------ */
/* useParallax                                                         */
/* ------------------------------------------------------------------ */

/**
 * Scroll-linked vertical drift. speed > 0 drifts down slower than scroll
 * (background feel), speed < 0 drifts opposite (foreground feel).
 */
export function useParallax<T extends HTMLElement>(speed = 0.12) {
  const ref = useRef<T | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { y: -40 * speed * 10 },
        {
          y: 40 * speed * 10,
          ease: 'none',
          scrollTrigger: {
            trigger: el.parentElement ?? el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6,
          },
        }
      );
    }, el);

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speed]);

  return ref;
}
