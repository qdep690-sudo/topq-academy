/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - HeroSection Component (Scene 01: the brand reveal)
 *  - With WebGL: a React Three Fiber scene (cinematic/BrandRevealScene). An
 *    orange light trail streaks through a dark space and draws the TopQ mark
 *    (bowl, stem, arrow fired like a flare); "WELCOME TO TOPQ ACADEMY" flips up
 *    in extruded letters, then recedes as the HTML headline and copy arrive.
 *  - Wide screens (xl+): the frame holds while the visitor scrolls; the copy
 *    lifts away and the camera flies through the bowl of the q into light,
 *    then the frame hands over to the next section. Reverses on scroll-up.
 *  - Compact screens: the 3D plays in a band above the copy, no fly-through.
 *  - No WebGL / reduced motion: the CSS emblem version (no 3D).
 *  - Any interaction during the intro fast-forwards it.
 */

import React, { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { Reveal, SplitWords, gsap, prefersReducedMotion } from '../lib/anim';
import { HeroOrbit } from './HeroOrbit';
import { scrollToSection } from '../lib/sectionNav';
import { BRAND_ORANGE } from './BrandLogo';
import { brandState, resetBrandState } from '../cinematic/brandState';
import { canUseWebGL, isLowPower } from '../cinematic/webgl';

interface HeroSectionProps {
  onExploreTracks: () => void;
}


/** When the intro has played, the copy starts (seconds): CSS emblem / 3D brand reveal. */
const COPY_AT = 1.15;
const COPY_AT_3D = 5.7; // logo builds, the welcome holds, then the content arrives
/** Hero reveals are timed from mount, not from scrolling into view (the hero can be taller than a phone screen). */
const HERO_START = 'top 400%';

/** A number that counts up once, after `delay` seconds (shown final under reduced motion). */
const FactNumber: React.FC<{ to: number; delay: number }> = ({ to, delay }) => {
  const ref = useRef<HTMLSpanElement | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const c = { v: 0 };
    el.textContent = '0';
    const tw = gsap.to(c, {
      v: to,
      duration: 1.6,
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

/** The TopQ mark, built from parts so it can assemble itself. */
const HeroEmblem: React.FC = () => (
  <div className="hero-emblem" aria-hidden="true">
    <span className="he-trail" />
    <span className="he-ring" />
    <span className="he-ring he-ring--2" />
    <svg viewBox="0 0 100 100" className="he-mark">
      <rect className="he-tile" width="100" height="100" rx="24" fill="#111111" />
      <rect x="0.75" y="0.75" width="98.5" height="98.5" rx="23.25" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1.5" />
      <circle className="he-bowl" cx="43" cy="57" r="18.5" fill="none" stroke={BRAND_ORANGE} strokeWidth="12" pathLength={1} />
      <rect className="he-stem" x="61" y="31" width="12" height="57" rx="1.5" fill={BRAND_ORANGE} />
      <path className="he-arrow" d="M67.5 10 L84 34 L51 34 Z" fill={BRAND_ORANGE} />
    </svg>
  </div>
);

const BrandRevealScene = lazy(() => import('../cinematic/BrandRevealScene'));

/** Full cinematic mode (sticky frame + scroll fly-through) needs room for the copy beside the stats. */
const WIDE = '(min-width: 1280px)';
/** Smallest screen that loads the 3D brand scene (tablets and up). */
const CINE_MIN = '(min-width: 768px)';

export const HeroSection: React.FC<HeroSectionProps> = ({ onExploreTracks }) => {
  const rootRef = useRef<HTMLElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const logoAnchorRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);

  // 3D needs WebGL and motion; otherwise the CSS emblem version below is used.
  // Phones get the CSS emblem: the 3D scene (~1 MB, most of the main-thread time) delayed the hero there.
  const [cine] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(CINE_MIN).matches && canUseWebGL() && !prefersReducedMotion()
  );
  const [low] = useState(() => typeof window !== 'undefined' && isLowPower());
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.matchMedia(WIDE).matches);
  const [active, setActive] = useState(true);
  // the 3D intro and the copy wait for the scene to be ready (or a timeout), so they play in sync
  const [go, setGo] = useState(() => !cine);
  const copyAt = cine ? COPY_AT_3D : COPY_AT;

  useLayoutEffect(() => {
    if (!cine) return;
    brandState.ready = false;
    brandState.onReady = () => setGo(true);
    const t = window.setTimeout(() => setGo(true), 6000);
    return () => {
      brandState.onReady = null;
      window.clearTimeout(t);
    };
  }, [cine]);

  const scrollToNext = (e: React.MouseEvent) => {
    e.preventDefault();
    scrollToSection('gen-ai');
  };

  useEffect(() => {
    const mq = window.matchMedia(WIDE);
    const on = () => setWide(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  // Render the 3D scene only while the hero is on screen.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !cine) return;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: '100px' });
    io.observe(root);
    return () => io.disconnect();
  }, [cine]);

  // Tell the 3D scene where the DOM wants the logo and the welcome line.
  useLayoutEffect(() => {
    if (!cine) return;
    const measure = () => {
      const stage = stageRef.current;
      if (!stage) return;
      const s = stage.getBoundingClientRect();
      if (wide && logoAnchorRef.current) {
        const l = logoAnchorRef.current.getBoundingClientRect();
        // the welcome moment: big mark centre stage, the line beneath it
        brandState.anchors.introLogo = { x: s.width / 2, y: s.height * 0.4, w: Math.min(s.height * 0.21, 190) };
        brandState.anchors.title = { x: s.width / 2, y: s.height * 0.63, w: Math.min(s.width * 0.6, 960) };
        // resting place above the headline
        brandState.anchors.logo = { x: l.left + l.width / 2 - s.left, y: l.top + l.height / 2 - s.top, w: l.width };
      } else {
        // compact layouts: the 3D sits in its own band above the copy
        const lw = Math.min(110, s.width * 0.26);
        brandState.anchors.logo = { x: s.width / 2, y: s.height * 0.42, w: lw };
        brandState.anchors.introLogo = brandState.anchors.logo;
        brandState.anchors.title = { x: s.width / 2, y: s.height * 0.84, w: s.width * 0.88 };
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (stageRef.current) ro.observe(stageRef.current);
    document.fonts?.ready.then(measure);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [cine, wide]);

  // Pointer → gentle lean of the mark and camera.
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || !cine) return;
    const onMove = (e: PointerEvent) => {
      const r = frame.getBoundingClientRect();
      brandState.pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      brandState.pointer.y = -(((e.clientY - r.top) / r.height) * 2 - 1);
    };
    const onLeave = () => {
      brandState.pointer.x = 0;
      brandState.pointer.y = 0;
    };
    frame.addEventListener('pointermove', onMove);
    frame.addEventListener('pointerleave', onLeave);
    return () => {
      frame.removeEventListener('pointermove', onMove);
      frame.removeEventListener('pointerleave', onLeave);
    };
  }, [cine]);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion() || !go) return;
    const ctx = gsap.context(() => {
      if (cine) {
        /* ---- Scene 01 intro: the light trail draws the mark, then WELCOME ---- */
        resetBrandState();
        const I = brandState.intro;
        // 0–2.6s the light trail builds the mark · 2.5s WELCOME rises and holds
        // ~4.9s the welcome recedes as the mark glides up · 5.7s the content arrives
        const intro = gsap
          .timeline({ delay: 0.25 })
          .to(I, { camera: 1, duration: 3.4, ease: 'power2.out' }, 0)
          .to(I, { trail: 1, duration: 1.4, ease: 'power2.inOut' }, 0)
          .to(I, { tile: 1, duration: 0.9, ease: 'back.out(1.5)' }, 0.8)
          .to(I, { bowl: 1, duration: 0.6, ease: 'power1.inOut' }, 1.4)
          .to(I, { stem: 1, duration: 0.3, ease: 'power2.out' }, 2.0)
          .to(I, { arrow: 1, duration: 0.55, ease: 'power3.out' }, 2.3)
          .to(I, { burst: 1, duration: 1.1, ease: 'power2.out' }, 2.35)
          .to(I, { welcome: 1, duration: 1.3, ease: 'power1.out' }, 2.5)
          .to(I, { welcomeOut: 1, duration: 0.8, ease: 'power2.in' }, 4.85)
          .to(I, { settle: 1, duration: 1.15, ease: 'power3.inOut' }, 4.85);

        // impatient visitors: any interaction fast-forwards the intro
        const hurry = () => {
          intro.timeScale(4);
          ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((ev) => window.removeEventListener(ev, hurry));
        };
        ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((ev) => window.addEventListener(ev, hurry, { passive: true }));

        if (wide) {
          /* ---- scroll: copy lifts away, camera flies through the q, light floods, frame hands over ---- */
          gsap
            .timeline({
              scrollTrigger: {
                trigger: root,
                start: 'top top',
                end: 'bottom bottom',
                scrub: 0.5,
                onUpdate: (self) => {
                  brandState.scroll = self.progress;
                },
              },
            })
            .fromTo('.hero-lift, .hero-scroll', { y: 0, autoAlpha: 1 }, { y: -160, autoAlpha: 0, duration: 0.32, ease: 'power1.in' }, 0)
            .fromTo('.hero-flare', { autoAlpha: 0 }, { autoAlpha: 0.9, duration: 0.12, ease: 'power2.in' }, 0.62)
            .to('.hero-flare', { autoAlpha: 0, duration: 0.12 }, 0.76)
            .fromTo('.hero-frame', { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.12, ease: 'none' }, 0.88);
        } else {
          // compact layouts: the hero is taller than the screen, so only the 3D band fades as it leaves
          gsap.fromTo('.hero-stage3d', { autoAlpha: 1 }, {
            autoAlpha: 0,
            ease: 'power1.in',
            scrollTrigger: { trigger: '.hero-stage3d', start: 'top top', end: 'bottom top', scrub: 0.6 },
          });
        }
        return () => ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((ev) => window.removeEventListener(ev, hurry));
      }

      /* ---- fallback: the CSS mark assembles and fires its arrow ---- */
      gsap
        .timeline({ delay: 0.15 })
        .fromTo('.he-tile', { scale: 0.55, autoAlpha: 0, transformOrigin: '50% 50%' }, { scale: 1, autoAlpha: 1, duration: 0.55, ease: 'back.out(1.7)' })
        .fromTo('.he-bowl', { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.5, ease: 'power2.inOut' }, 0.3)
        .fromTo('.he-stem', { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: 0.3, ease: 'power3.out' }, 0.62)
        .fromTo('.he-arrow', { y: 34, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.28, ease: 'power4.out' }, 0.85)
        .fromTo('.he-trail', { scaleY: 0, autoAlpha: 1 }, { scaleY: 1, duration: 0.45, ease: 'power3.out' }, 0.85)
        .to('.he-trail', { autoAlpha: 0, duration: 0.6, ease: 'power1.in' }, 1.2)
        .fromTo('.he-ring', { scale: 0.6, autoAlpha: 0.8 }, { scale: 2.6, autoAlpha: 0, duration: 1.1, ease: 'power2.out', stagger: 0.18 }, 0.9);

      // the night lifts as the hero scrolls away (wide screens, where the hero fits the screen)
      if (wide) {
        const scrub = { trigger: root, start: 'top top', end: 'bottom top', scrub: 0.6 };
        gsap.fromTo('.hero-backdrop', { autoAlpha: 1 }, { autoAlpha: 0, ease: 'power1.in', scrollTrigger: scrub });
        gsap.fromTo('.hero-orbit', { autoAlpha: 1 }, { autoAlpha: 0, ease: 'power1.in', scrollTrigger: scrub });
        gsap.fromTo('.hero-lift', { y: 0, autoAlpha: 1 }, { y: -140, autoAlpha: 0, ease: 'power1.in', scrollTrigger: { ...scrub, end: 'bottom 25%' } });
      }
      return undefined;
    }, root);
    return () => ctx.revert();
  }, [cine, wide, go]);

  const cineWide = cine && wide;

  return (
    <section
      ref={rootRef}
      id="hero"
      className={`hero-stage hero-night dark relative isolate text-ink ${cineWide ? 'hero-cine' : 'overflow-hidden'}`}
      aria-label="Welcome to TopQ Academy"
    >
      <div ref={frameRef} className="hero-frame">
        {/* Night sky (also the backdrop while the 3D loads) */}
        <div aria-hidden="true" className="hero-backdrop absolute inset-0 -z-10" />

        {cine ? (
          <div ref={stageRef} className={`hero-stage3d ${cineWide ? 'hero-stage3d--full' : 'hero-stage3d--top'}`} aria-hidden="true">
            <Suspense fallback={null}>
              <BrandRevealScene active={active} low={low} />
            </Suspense>
          </div>
        ) : (
          <HeroOrbit />
        )}
        {cineWide && <div aria-hidden="true" className="hero-flare" />}

        <div className="hero-inner hero-lift relative z-10 mx-auto px-5 sm:px-8 pointer-events-none">
          {/* the mark: 3D (anchored here) or the CSS version */}
          {cineWide ? (
            <div ref={logoAnchorRef} className="hero-logo-anchor" aria-hidden="true" />
          ) : cine ? (
            <div className="hero-compact-spacer" aria-hidden="true" />
          ) : (
            <HeroEmblem />
          )}

          {/* remounts when the scene is ready, so every reveal plays after the welcome */}
          <div key={go ? 'go' : 'wait'} className={go ? undefined : 'invisible'}>
            <Reveal start={HERO_START} y={8} delay={copyAt - 0.15} className="hero-kicker" data-hero-copy>
              <span>TopQ Academy</span>
              <span aria-hidden="true" className="hero-kicker-dot" />
              <span>AI Engineering &amp; Technology</span>
            </Reveal>

            <h1 ref={titleRef} data-hero-copy className="hero-headline">
              <span className="sr-only">Welcome to TopQ Academy. </span>
              <span className="block">
                <SplitWords start={HERO_START}
                  text="Learn In–Demand Skills."
                  delay={copyAt}
                  wordClassName={(w) => (w === 'In–Demand' || w === 'Skills.' ? 'hero-accent' : undefined)}
                />
              </span>
              <span className="block">
                <SplitWords start={HERO_START} text="Build Your Tech Career." delay={copyAt + 0.15} />
              </span>
            </h1>

            <Reveal start={HERO_START} delay={copyAt + 0.4} y={12}>
              <p data-hero-copy className="hero-lede">
                Build production-grade Gen AI systems, RAG pipelines, autonomous multi-agent swarms with LangGraph,
                and prepare for your next career with industry certification in Mysore.
              </p>
            </Reveal>

            <Reveal start={HERO_START} delay={copyAt + 0.55} y={12} className="hero-actions">
              <button data-hero-copy onClick={onExploreTracks} className="hero-btn pointer-events-auto">
                <span>Explore Programs</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </Reveal>

            {/* Proof points: one quiet facts row (the whole row, hairline included, fades in together) */}
            <Reveal start={HERO_START} delay={copyAt + 0.75} y={10} data-hero-copy>
              <div className="hero-facts">
              <div className="hero-fact">
                <div className="hero-fact-num">
                  <FactNumber to={95} delay={copyAt + 0.9} />
                  <span className="hero-fact-unit">%</span>
                </div>
                <div className="hero-fact-label">Placement Rate</div>
                <div className="hero-fact-note">Within 120 days of cohort completion</div>
              </div>
              <div className="hero-fact">
                <div className="hero-fact-num">
                  <FactNumber to={500} delay={copyAt + 1.0} />
                  <span className="hero-fact-unit">+</span>
                </div>
                <div className="hero-fact-label">Hiring Partners</div>
                <div className="hero-fact-note">Startups to Fortune 500 tech enterprises</div>
              </div>
              <ul className="hero-fact hero-fact--list">
                {['100% Placement Assistance*', 'Hands-on Experience', 'Internship Opportunities'].map((label) => (
                  <li key={label}>
                    <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2.5} />
                    <span>{label}</span>
                  </li>
                ))}
              </ul>
              </div>
            </Reveal>

            <Reveal start={HERO_START} delay={copyAt + 1.0} y={6}>
              <p data-hero-copy className="hero-footnote">
                * Placement assistance includes unlimited 1:1 resume audits, portfolio reviews, and direct referral
                interview rounds with partner tech firms until placement.
              </p>
            </Reveal>
          </div>
        </div>

        {/* Scroll cue: a thin line, arrives with the content */}
        <a
          key={go ? 'cue-go' : 'cue-wait'}
          href="#gen-ai"
          onClick={scrollToNext}
          className={`hero-scroll ${go ? '' : 'invisible'}`}
          style={{ ['--cue-delay' as string]: `${copyAt + 1.3}s` }}
        >
          <span>Scroll</span>
          <i aria-hidden="true" />
        </a>
      </div>
    </section>
  );
};

export default HeroSection;
