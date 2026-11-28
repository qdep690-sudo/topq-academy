/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - HeroSection Component (Scene 01: the brand reveal)
 *  - With WebGL: a React Three Fiber scene (cinematic/BrandRevealScene). The
 *    animation comes first: an orange light trail streaks through a dark space
 *    and draws the TopQ mark centre stage (bowl, stem, arrow fired like a
 *    flare); "WELCOME TO TOPQ ACADEMY" flips up in extruded letters, then
 *    recedes as the mark glides up and the HTML headline and copy arrive.
 *  - Wide screens (xl+): the frame holds while the visitor scrolls; the copy
 *    lifts away and the camera flies through the bowl of the q into light,
 *    then the frame hands over to the next section. Reverses on scroll-up.
 *  - Compact screens: the 3D plays in a band above the copy, no fly-through.
 *  - No WebGL / reduced motion: the CSS emblem version (no 3D).
 *  - Any interaction during the intro fast-forwards it.
 */

import React, { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Reveal, SplitWords, gsap, prefersReducedMotion } from '../lib/anim';
import { HeroOrbit } from './HeroOrbit';
import { HERO_ROLES, HeroCareerTags, HeroStats, useRoleCycle } from './HeroExtras';
import { HERO_H1_LEAD, HERO_KICKER } from '../data/heroRoles';
import { scrollToSection } from '../lib/sectionNav';
import { BRAND_ORANGE } from './BrandLogo';
import { brandState } from '../cinematic/brandState';
import { isLowPower, mayHaveWebGL } from '../cinematic/webgl';

interface HeroSectionProps {
  onExploreTracks: () => void;
}


/** When the intro has played, the copy starts (seconds): CSS emblem / 3D brand reveal. */
const COPY_AT = 1.15;
const COPY_AT_3D = 1.75; // logo builds, the welcome flashes, then the content arrives
/** Longest wait (ms) for the 3D scene before the intro and copy start anyway. */
const SCENE_WAIT_MS = 1200;
/** Hero reveals are timed from mount, not from scrolling into view (the hero can be taller than a phone screen). */
const HERO_START = 'top 400%';

/**
 * The cycling job role. Every role sits in the same grid cell, so the line
 * always reserves the size of the longest one: no layout shift on change.
 * Controlled by useRoleCycle (shared with the career tags and the pathway).
 */
const RoleRotator: React.FC<{ index: number; prev: number }> = ({ index, prev }) => (
  <span className="hero-roles">
    <span className="sr-only">{HERO_ROLES.join(', ')} </span>
    {HERO_ROLES.map((role, i) => {
      let n = 0; // running letter index, drives the stagger
      return (
        <span key={role} aria-hidden="true" className={`hero-role hero-accent${i === index ? ' is-active' : i === prev ? ' is-leaving' : ''}`}>
          {role.split(' ').map((word, w) => (
            <React.Fragment key={w}>
              {w > 0 && ' '}
              <span className="hero-role-word">
                {Array.from(word).map((ch, c) => (
                  <span key={c} className="hero-role-ch" style={{ ['--i' as string]: n++ }}>
                    {ch}
                  </span>
                ))}
              </span>
            </React.Fragment>
          ))}
        </span>
      );
    })}
  </span>
);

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

const loadScene = () => import('../cinematic/BrandRevealScene');
// Start fetching the 3D chunk as soon as this module runs (before React's first render)
// on screens that will use it, so it isn't queued behind the rest of the app.
const scenePromise =
  typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches && !prefersReducedMotion() && mayHaveWebGL()
    ? loadScene()
    : null;
scenePromise?.catch(() => {
  /* surfaced through lazy() below; SceneBoundary switches to the CSS hero */
});
const BrandRevealScene = lazy(() => scenePromise ?? loadScene());

/**
 * If the 3D scene can't run (no WebGL context, or its chunk failed to load),
 * the hero switches to its CSS version instead of breaking the page.
 */
class SceneBoundary extends React.Component<{ onFail: () => void; children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * The welcome intro plays once per page load. Coming back to the homepage
 * (client-side navigation) or resizing shows the finished state; only a
 * full refresh resets this module flag and replays it.
 */
let introPlayed = false;
/** Copy delay (seconds) when the intro is skipped. */
const COPY_AT_SKIP = 0.2;

/** Puts the 3D intro straight into its finished state. */
const finishIntro = () => {
  Object.keys(brandState.intro).forEach((k) => {
    brandState.intro[k as keyof typeof brandState.intro] = 1;
  });
};

/** Full cinematic mode (sticky frame + scroll fly-through) needs room for the copy beside the stats. */
const WIDE = '(min-width: 1280px)';
/** Smallest screen that loads the 3D brand scene (tablets and up). */
const CINE_MIN = '(min-width: 768px)'; // keep in sync with the early chunk fetch above

export const HeroSection: React.FC<HeroSectionProps> = ({ onExploreTracks }) => {
  const rootRef = useRef<HTMLElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const logoAnchorRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);

  // 3D needs WebGL and motion; otherwise the CSS emblem version below is used.
  // Phones get the CSS emblem: the 3D scene (~1 MB, most of the main-thread time) delayed the hero there.
  const [cine, setCine] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(CINE_MIN).matches && mayHaveWebGL() && !prefersReducedMotion()
  );
  const [low] = useState(() => typeof window !== 'undefined' && isLowPower());
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.matchMedia(WIDE).matches);
  const [active, setActive] = useState(true);
  // captured at mount: has the welcome intro already played during this page load?
  const [skipIntro] = useState(() => introPlayed);
  // the 3D intro and the copy wait for the scene to be ready (or a timeout), so they play in sync
  const [go, setGo] = useState(() => !cine || skipIntro);
  const copyAt = skipIntro ? COPY_AT_SKIP : cine ? COPY_AT_3D : COPY_AT;
  // one role, shared by the headline, the career tags and the pathway
  const cycle = useRoleCycle(go ? copyAt : null);

  useLayoutEffect(() => {
    if (!cine || skipIntro) return;
    brandState.ready = false;
    brandState.onReady = () => setGo(true);
    const t = window.setTimeout(() => setGo(true), SCENE_WAIT_MS);
    return () => {
      brandState.onReady = null;
      window.clearTimeout(t);
    };
  }, [cine, skipIntro]);

  // the scene couldn't start (no WebGL context / chunk failed): CSS version, copy right away
  const sceneFailed = () => {
    setCine(false);
    setGo(true);
  };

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
        // the welcome moment: big mark centre stage, the line beneath it (the copy isn't shown yet)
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
    // the copy block can change height without the stage resizing (it moves the mark's anchor)
    const copyBlock = logoAnchorRef.current?.parentElement;
    if (copyBlock) ro.observe(copyBlock);
    document.fonts?.ready.then(measure);
    window.addEventListener('resize', measure);
    // the route's enter animation slides the page (not the sticky navbar) for a moment:
    // measure again once it has finished, so the navbar–mark gap is the real one
    const onAnimEnd = (e: AnimationEvent) => {
      if ((e.target as Element | null)?.classList?.contains('page-enter')) measure();
    };
    document.addEventListener('animationend', onAnimEnd);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
      document.removeEventListener('animationend', onAnimEnd);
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

  /* ---- Scene 01 intro (3D): the light trail draws the mark, then WELCOME ---- */
  useLayoutEffect(() => {
    if (!cine || !go || prefersReducedMotion()) return;
    const I = brandState.intro;
    const replay = introPlayed;
    introPlayed = true;
    Object.keys(I).forEach((k) => {
      I[k as keyof typeof I] = 0;
    });
    if (replay) {
      finishIntro();
      return;
    }
    // 0–0.9s the light trail builds the mark · 0.8s WELCOME rises, holds briefly
    // ~1.5s the welcome recedes as the mark glides up · 1.75s the content arrives
    const intro = gsap
      .timeline({ delay: 0.05 })
      .to(I, { camera: 1, duration: 1.3, ease: 'power2.out' }, 0)
      .to(I, { trail: 1, duration: 0.5, ease: 'power2.inOut' }, 0)
      .to(I, { tile: 1, duration: 0.4, ease: 'back.out(1.5)' }, 0.2)
      .to(I, { bowl: 1, duration: 0.25, ease: 'power1.inOut' }, 0.45)
      .to(I, { stem: 1, duration: 0.15, ease: 'power2.out' }, 0.65)
      .to(I, { arrow: 1, duration: 0.25, ease: 'power3.out' }, 0.75)
      .to(I, { burst: 1, duration: 0.5, ease: 'power2.out' }, 0.8)
      .to(I, { welcome: 1, duration: 0.5, ease: 'power1.out' }, 0.8)
      .to(I, { welcomeOut: 1, duration: 0.35, ease: 'power2.in' }, 1.5)
      .to(I, { settle: 1, duration: 0.6, ease: 'power3.inOut' }, 1.5);

    // impatient visitors: any interaction fast-forwards the intro
    const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
    const hurry = () => {
      intro.timeScale(4);
      events.forEach((ev) => window.removeEventListener(ev, hurry));
    };
    events.forEach((ev) => window.addEventListener(ev, hurry, { passive: true }));
    return () => {
      events.forEach((ev) => window.removeEventListener(ev, hurry));
      // leave the mark finished (not half-built) if the hero unmounts mid-intro
      intro.kill();
      finishIntro();
    };
  }, [cine, go]);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion() || !go) return;
    const ctx = gsap.context(() => {
      if (cine) {
        brandState.scroll = 0;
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
            // the copy clears out first (gone by ~14%), only then does the camera turn to the mark
            .fromTo('.hero-lift, .hero-scroll', { y: 0, autoAlpha: 1 }, { y: -90, autoAlpha: 0, duration: 0.14, ease: 'power2.in' }, 0)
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
        return;
      }

      /* ---- fallback: the CSS mark assembles and fires its arrow (once per page load) ---- */
      const replayEmblem = introPlayed;
      introPlayed = true;
      if (!replayEmblem) gsap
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
    }, root);
    return () => ctx.revert();
  }, [cine, wide, go]);

  const cineWide = cine && wide;

  return (
    <section
      ref={rootRef}
      id="hero"
      className={`hero-stage hero-night dark relative isolate text-ink ${cineWide ? 'hero-cine' : 'overflow-hidden'}`}
      aria-label="Welcome to TOPq Academy"
    >
      <div ref={frameRef} className="hero-frame">
        {/* Night sky (also the backdrop while the 3D loads) */}
        <div aria-hidden="true" className="hero-backdrop absolute inset-0 -z-10" />

        {cine ? (
          <div ref={stageRef} className={`hero-stage3d ${cineWide ? 'hero-stage3d--full' : 'hero-stage3d--top'}`} aria-hidden="true">
            <SceneBoundary onFail={sceneFailed}>
              <Suspense fallback={null}>
                <BrandRevealScene active={active} low={low} welcome />
              </Suspense>
            </SceneBoundary>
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
              <span>{HERO_KICKER[0]}</span>
              <span aria-hidden="true" className="hero-kicker-dot" />
              <span>{HERO_KICKER[1]}</span>
            </Reveal>

            <h1 ref={titleRef} data-hero-copy className="hero-headline">
              <span className="sr-only">{HERO_H1_LEAD} </span>
              <span className="block">
                <SplitWords start={HERO_START} text="Become a" delay={copyAt} />
              </span>{' '}
              <Reveal as="span" start={HERO_START} delay={copyAt + 0.15} y={18} className="block">
                <RoleRotator index={cycle.index} prev={cycle.prev} />
              </Reveal>
            </h1>

            <Reveal start={HERO_START} delay={copyAt + 0.4} y={12} data-hero-copy>
              <HeroCareerTags cycle={cycle} />
            </Reveal>

            <Reveal start={HERO_START} delay={copyAt + 0.55} y={12} className="hero-actions">
              <button data-hero-copy onClick={onExploreTracks} className="hero-btn pointer-events-auto">
                <span>Explore Programs</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </Reveal>

            {/* Proof points: three separate cards (ring · network · checklist), arriving one after another */}
            <Reveal start={HERO_START} delay={copyAt + 0.75} y={14} stagger={0.12} className="hero-stats" data-hero-copy>
              <HeroStats at={copyAt + 0.9} />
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
