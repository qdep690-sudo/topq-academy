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
 * ScrollTriggers on unmount (safe across SPA route changes).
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

    const targets: gsap.TweenTarget =
      stagger != null ? Array.from(el.children) : el;

    const ctx = gsap.context(() => {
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
          scrollTrigger: {
            trigger: el,
            start,
            once: true,
          },
        }
      );
    }, el);

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const Comp = Tag as React.ElementType;
  return (
    <Comp ref={ref} {...rest}>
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
}

export const SplitWords: React.FC<SplitWordsProps> = ({
  text,
  className,
  wordClassName,
  as: Tag = 'span',
  delay = 0,
  start = 'top 88%',
}) => {
  const ref = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const words = el.querySelectorAll<HTMLElement>('[data-word]');
    const ctx = gsap.context(() => {
      gsap.fromTo(
        words,
        { yPercent: 115, autoAlpha: 0 },
        {
          yPercent: 0,
          autoAlpha: 1,
          duration: 0.85,
          delay,
          ease: 'power4.out',
          stagger: 0.05,
          scrollTrigger: { trigger: el, start, once: true },
        }
      );
    }, el);

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  const Comp = Tag as React.ElementType;
  const words = text.split(' ');

  return (
    // One copy of the text: the animated words themselves (with their spaces), so
    // search engines and screen readers read the heading once, not twice.
    <Comp ref={ref} className={className}>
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
