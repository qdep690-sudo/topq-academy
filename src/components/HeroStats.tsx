/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - HeroStats Component
 * The hero's two outcome highlights, each with its own treatment (no shared card):
 *  - 95% Placement Rate  → a rubber-stamp seal that slams onto the page:
 *    drop + impact shake, ink flash, burst particles, count-up, rotating seal text
 *  - 500+ Hiring Partners → elastic scale-up, pulse rings, rising motes
 * Desktop (xl+): pinned at either side of the composition. Below xl: in flow.
 */

import React, { useLayoutEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '../lib/anim';

const BURST_COUNT = 16;
const MOTE_COUNT = 7;

const fmt = (v: number, suffix: string) => `${Math.round(v).toLocaleString('en-IN')}${suffix}`;

/* ---------------- 95% stamp ---------------- */

const PlacementStamp: React.FC = () => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const numRef = useRef<HTMLSpanElement | null>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const num = numRef.current;
    if (!root || !num) return;
    if (prefersReducedMotion()) {
      num.textContent = fmt(95, '%');
      root.classList.add('is-live');
      return;
    }
    const q = gsap.utils.selector(root);
    const counter = { v: 0 };
    const ctx = gsap.context(() => {
      gsap
        .timeline({ delay: 1.1, onComplete: () => root.classList.add('is-live') })
        .fromTo(
          q('.stamp-seal'),
          { autoAlpha: 0, scale: 2.4, rotation: -34, filter: 'blur(6px)' },
          { autoAlpha: 1, scale: 1, rotation: -9, filter: 'blur(0px)', duration: 0.42, ease: 'power4.in' }
        )
        // impact
        .to(root, { x: 3, y: 2, duration: 0.05, yoyo: true, repeat: 3, ease: 'none' })
        .fromTo(q('.stamp-shock'), { scale: 0.4, autoAlpha: 0.9 }, { scale: 2.2, autoAlpha: 0, duration: 0.7, ease: 'power2.out' }, 0.42)
        .fromTo(q('.hs-flash'), { scale: 0, autoAlpha: 0 }, { scale: 2.4, autoAlpha: 1, duration: 0.18, ease: 'power2.out' }, 0.4)
        .to(q('.hs-flash'), { autoAlpha: 0, duration: 0.5 }, 0.58)
        .fromTo(
          q('.hs-particle'),
          { x: 0, y: 0, scale: 1, autoAlpha: 1 },
          {
            x: (i: number) => Math.cos((i / BURST_COUNT) * Math.PI * 2) * gsap.utils.random(80, 150),
            y: (i: number) => Math.sin((i / BURST_COUNT) * Math.PI * 2) * gsap.utils.random(70, 130),
            scale: 0,
            autoAlpha: 0,
            duration: () => gsap.utils.random(0.7, 1.2),
            ease: 'power3.out',
          },
          0.42
        )
        .to(counter, { v: 95, duration: 1.4, ease: 'power2.out', onUpdate: () => { num.textContent = fmt(counter.v, '%'); } }, 0.3)
        .fromTo(q('.stamp-caption'), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out' }, 0.7);
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="hs-stat hs-stamp relative flex flex-col items-center text-center pointer-events-auto" role="listitem">
      <div className="stamp-seal relative">
        <span aria-hidden="true" className="stamp-shock" />
        <span aria-hidden="true" className="hs-flash" />
        {Array.from({ length: BURST_COUNT }).map((_, i) => (
          <span key={i} aria-hidden="true" className={`hs-particle ${i % 3 === 0 ? 'hs-particle--lg' : ''}`} />
        ))}
        <svg viewBox="0 0 200 200" className="stamp-ring" aria-hidden="true">
          <defs>
            <path id="stamp-circle" d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0" />
          </defs>
          <circle cx="100" cy="100" r="97" className="stamp-edge" />
          <circle cx="100" cy="100" r="64" className="stamp-edge stamp-edge--inner" />
          <g className="stamp-text-spin">
            <text className="stamp-text">
              <textPath href="#stamp-circle" startOffset="0" textLength="498" lengthAdjust="spacing">
                PLACEMENT RATE ✦ WITHIN 120 DAYS ✦ TOPQ ACADEMY ✦
              </textPath>
            </text>
          </g>
        </svg>
        <span ref={numRef} className="stamp-number font-display font-black tabular-nums">
          {fmt(0, '%')}
        </span>
      </div>
      <div className="stamp-caption mt-3">
        <div className="text-sm font-bold text-ink">Placement Rate</div>
        <p className="mt-0.5 text-xs font-medium text-ink-muted">Within 120 days of cohort completion</p>
      </div>
    </div>
  );
};

/* ---------------- 500+ pulse ---------------- */

const PartnersPulse: React.FC = () => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const numRef = useRef<HTMLSpanElement | null>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const num = numRef.current;
    if (!root || !num) return;
    if (prefersReducedMotion()) {
      num.textContent = fmt(500, '+');
      root.classList.add('is-live');
      return;
    }
    const q = gsap.utils.selector(root);
    const counter = { v: 0 };
    const ctx = gsap.context(() => {
      gsap
        .timeline({ delay: 1.9, onComplete: () => root.classList.add('is-live') })
        .fromTo(root, { autoAlpha: 0, scale: 0.4, filter: 'blur(6px)' }, { autoAlpha: 1, scale: 1, filter: 'blur(0px)', duration: 1.1, ease: 'back.out(1.8)' })
        .fromTo(q('.hs-ring'), { scale: 0.2, autoAlpha: 0.9 }, { scale: 2.4, autoAlpha: 0, duration: 1.3, ease: 'power2.out', stagger: 0.22 }, 0.15)
        .to(counter, { v: 500, duration: 1.6, ease: 'power2.out', onUpdate: () => { num.textContent = fmt(counter.v, '+'); } }, 0.2);
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="hs-stat hs-pulse relative flex flex-col items-center text-center pointer-events-auto" role="listitem">
      <div className="relative inline-flex">
        <span aria-hidden="true" className="hs-ring" />
        <span aria-hidden="true" className="hs-ring" />
        <span aria-hidden="true" className="hs-ring hs-ring--idle" />
        {Array.from({ length: MOTE_COUNT }).map((_, i) => (
          <span
            key={i}
            aria-hidden="true"
            className="hs-mote"
            style={{ left: `${8 + i * 13}%`, animationDelay: `${(i * 0.53) % 3}s`, animationDuration: `${2.6 + (i % 3) * 0.7}s` }}
          />
        ))}
        <span ref={numRef} className="hs-number relative font-display font-bold tracking-tight tabular-nums leading-none text-5xl sm:text-6xl">
          {fmt(0, '+')}
        </span>
      </div>
      <div className="mt-3 text-sm font-bold text-ink">Hiring Partners</div>
      <p className="mt-0.5 text-xs font-medium text-ink-muted max-w-[13rem]">Startups to Fortune 500 tech enterprises</p>
    </div>
  );
};

export const HeroStats: React.FC = () => (
  <div className="hero-stats" role="list" aria-label="TopQ Academy outcomes">
    <div className="hero-stats-slot hero-stats-slot--stamp">
      <PlacementStamp />
    </div>
    <div className="hero-stats-slot hero-stats-slot--partners">
      <PartnersPulse />
    </div>
  </div>
);

export default HeroStats;
