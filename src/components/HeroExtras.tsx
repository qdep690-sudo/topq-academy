/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - hero companions
 *  - useRoleCycle: the role shared by the headline, the career tags and the pathway
 *  - HeroCareerTags: "Where do you see yourself?" (hover a tag → the headline follows)
 *  - HeroStats: three proof-point cards (ring, network, checklist)
 * Everything here is CSS-animated (transform/opacity only) and static under reduced motion.
 */

import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { HeartHandshake } from 'lucide-react';
import { gsap, prefersReducedMotion } from '../lib/anim';
import { HERO_ROLES } from '../data/heroRoles';
import { HIRING_PARTNER_COUNT } from '../data/placement';

export { HERO_ROLES };

/** How long each role stays on screen (ms). */
const ROLE_HOLD = 2600;

export interface RoleCycle {
  index: number;
  prev: number;
  /** show role `i`; `holdMs` pauses the cycle (Infinity = until release) */
  pick: (i: number, holdMs?: number) => void;
  /** resume cycling after a short beat */
  release: () => void;
}

/**
 * Cycles HERO_ROLES every ROLE_HOLD ms, starting `startAfter` s from when it is set (null = not yet).
 * `liveRef` (optional): while it holds false (hero scrolled away) the cycle waits. Each change
 * re-renders the hero and restyles ~20 letters (rotateX, blur, glow), about a third of a
 * desktop's main thread while it plays, which nobody sees once the hero is off screen.
 */
export const useRoleCycle = (startAfter: number | null, liveRef?: React.RefObject<boolean>): RoleCycle => {
  const [{ index, prev }, setState] = useState({ index: 0, prev: -1 });
  const holdUntil = useRef(0);

  const go = useCallback((i: number) => {
    setState((s) => (s.index === i ? s : { index: i, prev: s.index }));
  }, []);

  useEffect(() => {
    if (startAfter === null) return;
    let interval: number | undefined;
    const kickoff = window.setTimeout(() => {
      interval = window.setInterval(() => {
        if (Date.now() < holdUntil.current || document.hidden || liveRef?.current === false) return;
        setState(({ index: i }) => ({ index: (i + 1) % HERO_ROLES.length, prev: i }));
      }, ROLE_HOLD);
    }, startAfter * 1000 + ROLE_HOLD);
    return () => {
      window.clearTimeout(kickoff);
      if (interval !== undefined) window.clearInterval(interval);
    };
  }, [startAfter]);

  const pick = useCallback(
    (i: number, holdMs = Infinity) => {
      holdUntil.current = Date.now() + holdMs;
      go(i);
    },
    [go]
  );
  const release = useCallback(() => {
    holdUntil.current = Date.now() + 1200;
  }, []);

  return { index, prev, pick, release };
};

/** A number that counts up once, after `delay` seconds (shown final under reduced motion). */
export const FactNumber: React.FC<{ to: number; delay: number }> = ({ to, delay }) => {
  const ref = useRef<HTMLSpanElement | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const c = { v: 0 };
    el.textContent = '0';
    const tw = gsap.to(c, {
      v: to,
      duration: 0.9,
      delay,
      ease: 'power2.out',
      onUpdate: () => {
        el.textContent = String(Math.round(c.v));
      },
    });
    return () => {
      tw.kill();
      el.textContent = String(to);
    };
  }, [to, delay]);
  return <span ref={ref}>{to}</span>;
};

const delayVar = (s: number) => ({ ['--d' as string]: `${s}s` }) as React.CSSProperties;

/* -------------------------------------------------------------------------- */
/* "Where do you see yourself in the future?"                                 */
/* -------------------------------------------------------------------------- */

export const HeroCareerTags: React.FC<{ cycle: RoleCycle }> = ({ cycle }) => (
  <div className="hero-tags-wrap">
    <p className="hero-tags-q" id="hero-tags-q">Where do you see yourself in the future?</p>
    <div className="hero-tags" role="group" aria-labelledby="hero-tags-q">
      {HERO_ROLES.map((role, i) => (
        <button
          key={role}
          type="button"
          className={`hero-tag${i === cycle.index ? ' is-active' : ''}`}
          aria-pressed={i === cycle.index}
          onPointerEnter={(e) => e.pointerType === 'mouse' && cycle.pick(i)}
          onPointerLeave={(e) => e.pointerType === 'mouse' && cycle.release()}
          onFocus={() => cycle.pick(i)}
          onBlur={cycle.release}
          onClick={() => cycle.pick(i, 6000)}
        >
          {role}
        </button>
      ))}
    </div>
  </div>
);

/* -------------------------------------------------------------------------- */
/* Stats: three separate cards                                                */
/* -------------------------------------------------------------------------- */

const PlacementCard: React.FC<{ at: number }> = ({ at }) => {
  const gid = useId().replace(/:/g, '');
  return (
    <div className="hs-card hs-card--ring">
      <div className="hs-ring">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <defs>
            <linearGradient id={`${gid}-ring`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffb547" />
              <stop offset="1" stopColor="#ff6a13" />
            </linearGradient>
          </defs>
          <circle cx="50" cy="50" r="42" className="hs-ring-track" />
          <circle cx="50" cy="50" r="42" pathLength={1} className="hs-ring-bar" stroke={`url(#${gid}-ring)`} style={delayVar(at)} />
        </svg>
        <div className="hs-ring-num">
          <FactNumber to={95} delay={at} />
          <span className="hero-fact-unit">%</span>
        </div>
      </div>
      <div>
        <div className="hs-label">Placement Rate</div>
        <div className="hs-note">Within 120 days of cohort completion</div>
      </div>
    </div>
  );
};

/** a small constellation of partner nodes around a hub */
const NET = [
  { x: 60, y: 40, r: 4.2 },
  { x: 22, y: 18, r: 2.4 },
  { x: 98, y: 14, r: 2.6 },
  { x: 108, y: 56, r: 2.2 },
  { x: 76, y: 72, r: 2.4 },
  { x: 30, y: 64, r: 2.2 },
  { x: 8, y: 42, r: 1.8 },
  { x: 116, y: 32, r: 1.8 },
  { x: 48, y: 8, r: 1.8 },
];
const NET_LINKS: [number, number][] = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 6], [2, 7], [1, 8], [8, 2], [3, 7], [4, 3], [5, 6]];

const PartnersCard: React.FC<{ at: number }> = ({ at }) => (
  <div className="hs-card hs-card--net">
    {/* Links and hub are static SVG; the pulsing nodes are HTML dots (transform/opacity
        on the compositor). Animated SVG circles restyled the hero on every frame. */}
    <div className="hs-net" aria-hidden="true">
      <svg viewBox="0 0 124 80">
        {NET_LINKS.map(([a, b], i) => (
          <line key={i} x1={NET[a].x} y1={NET[a].y} x2={NET[b].x} y2={NET[b].y} />
        ))}
        <circle cx={NET[0].x} cy={NET[0].y} r={NET[0].r} className="hs-net-hub" />
      </svg>
      {NET.slice(1).map((n, i) => (
        <span
          key={i}
          className="hs-net-node"
          style={
            {
              left: `${(n.x / 124) * 100}%`,
              top: `${(n.y / 80) * 100}%`,
              ['--size' as string]: `${((n.r * 2) / 124) * 100}%`,
              ['--n' as string]: i + 1,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
    {/* Count shown only once verified (src/data/placement.ts) */}
    <div className="hs-num">
      {HIRING_PARTNER_COUNT ? (
        <>
          <FactNumber to={HIRING_PARTNER_COUNT} delay={at} />
          <span className="hero-fact-unit">+</span>
        </>
      ) : (
        'Direct'
      )}
    </div>
    <div className="hs-label">{HIRING_PARTNER_COUNT ? 'Hiring Partners' : 'Hiring Referrals'}</div>
    <div className="hs-note">Interview referrals to our hiring partner companies</div>
  </div>
);

const SUPPORT = ['100% Placement Assistance*', 'Hands-on Experience', 'Internship Opportunities'];

const SupportCard: React.FC<{ at: number }> = ({ at }) => (
  <div className="hs-card hs-card--support">
    <div className="hs-support-head">
      <span className="hs-support-icon" aria-hidden="true">
        <HeartHandshake className="w-4 h-4" strokeWidth={2} />
      </span>
      <div>
        <div className="hs-kicker">Career Support</div>
        <div className="hs-label hs-label--tight">Your Journey Matters</div>
      </div>
    </div>
    <ul className="hs-checks">
      {SUPPORT.map((label, i) => (
        <li key={label} style={delayVar(at + 0.25 + i * 0.22)}>
          <span className="hs-check" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M6 12.5l4 4L18.5 8" pathLength={1} />
            </svg>
          </span>
          <span>{label}</span>
        </li>
      ))}
    </ul>
  </div>
);

/** `at`: when (seconds from mount) the cards' own animations begin. */
export const HeroStats: React.FC<{ at: number }> = ({ at }) => (
  <>
    <PlacementCard at={at} />
    <PartnersCard at={at + 0.1} />
    <SupportCard at={at + 0.2} />
  </>
);
