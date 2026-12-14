/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TOPq Academy - HeroSection Component (Scene 01: the brand reveal)
 *  - Content first: the headline, buttons, stats and the TOPq Academy mark appear at
 *    once with a soft fade; no intro build-up (no light trail, rings or WELCOME).
 *  - With WebGL the mark is a React Three Fiber scene (cinematic/BrandRevealScene),
 *    started once the page has loaded and the visitor pauses; a static mark
 *    stands in until then.
 *  - Wide screens (xl+): the frame holds while the visitor scrolls; the copy
 *    lifts away and the camera flies through the bowl of the q into light,
 *    then the frame hands over to the next section. Reverses on scroll-up.
 *  - Compact screens: the 3D mark sits in a band above the copy, no fly-through.
 *  - No WebGL / reduced motion / phones: the CSS mark (no 3D).
 */

import React, { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from '../lib/router';
import { MASTERCLASS_PATH } from '../data/masterclass';
import { Reveal, SplitWords, gsap, prefersReducedMotion } from '../lib/anim';
import { HeroOrbit } from './HeroOrbit';
import { HERO_ROLES, HeroCareerTags, HeroStats, useRoleCycle } from './HeroExtras';
import { HERO_H1_LEAD, HERO_KICKER } from '../data/heroRoles';
import { scrollToSection } from '../lib/sectionNav';
import { BRAND_ORANGE, BrandMark } from './BrandLogo';
import { whenIdle } from '../lib/idle';
import { pauseWhenOffscreen } from '../lib/offscreen';
import { brandState } from '../cinematic/brandState';
import { isLowPower, mayHaveWebGL } from '../cinematic/webgl';

interface HeroSectionProps {
  onExploreTracks: () => void;
}


/**
 * When the copy starts (seconds). Content first: the headline and buttons show
 * straight away while the mark (3D or CSS) builds itself above them.
 */
const COPY_AT = 0.1;
const COPY_AT_3D = 0.1;
/** Longest wait (ms) for the 3D scene before the intro and copy start anyway. */
const SCENE_WAIT_MS = 3000; // the copy no longer waits for it
/**
 * Starting the 3D scene (WebGL context, shaders) costs ~1 s of main-thread work,
 * which froze scrolling when it ran during page load. It starts once the page has
 * loaded and the visitor has paused this long (no wheel, touch, keys, scrolling).
 */
const SCENE_QUIET_MS = 700;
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
        <span key={role} aria-hidden="true" className={`hero-role hero-accent${i === index ? ` is-active${prev < 0 ? ' is-first' : ''}` : i === prev ? ' is-leaving' : ''}`}>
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

/** The TOPq Academy mark (CSS version): shown as it is, fading in with the copy. */
const HeroEmblem: React.FC = () => (
  <div className="hero-emblem" aria-hidden="true">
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
  typeof window !== 'undefined' && window.matchMedia('(min-width: 1280px)').matches && !prefersReducedMotion() && mayHaveWebGL()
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
/** Smallest screen that loads the 3D brand scene. Wide only: without the intro, the compact 3D band was just a static mark (1 MB of 3D for it). */
const CINE_MIN = '(min-width: 1280px)'; // keep in sync with the early chunk fetch above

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
  // the 3D intro waits for the scene to be ready (or a timeout); the copy does not wait
  const [go, setGo] = useState(() => !cine || skipIntro);
  // the 3D scene is mounted only after load + a quiet moment (SCENE_QUIET_MS)
  const [sceneOn, setSceneOn] = useState(false);
  // its first frames are up: the static placeholder mark fades out
  const [sceneReady, setSceneReady] = useState(false);
  const copyAt = skipIntro ? COPY_AT_SKIP : cine ? COPY_AT_3D : COPY_AT;
  // one role, shared by the headline, the career tags and the pathway; it waits while the hero is off screen
  const heroOnScreen = useRef(true);
  const cycle = useRoleCycle(copyAt, heroOnScreen);

  useEffect(() => {
    if (!cine) return;
    const events = ['wheel', 'touchstart', 'touchmove', 'keydown', 'pointerdown', 'scroll'] as const;
    let quiet = 0;
    const stop = () => {
      events.forEach((ev) => window.removeEventListener(ev, arm));
      window.clearTimeout(quiet);
    };
    function arm() {
      window.clearTimeout(quiet);
      quiet = window.setTimeout(() => {
        stop();
        setSceneOn(true);
      }, SCENE_QUIET_MS);
    }
    const cancelIdle = whenIdle(
      () => {
        events.forEach((ev) => window.addEventListener(ev, arm, { passive: true }));
        arm();
      },
      { timeout: 2000 }
    );
    return () => {
      cancelIdle();
      stop();
    };
  }, [cine]);

  useLayoutEffect(() => {
    if (!cine || !sceneOn) return;
    const ready = () => {
      setGo(true);
      setSceneReady(true);
    };
    brandState.ready = false;
    brandState.onReady = ready;
    const t = window.setTimeout(ready, SCENE_WAIT_MS);
    return () => {
      brandState.onReady = null;
      window.clearTimeout(t);
    };
  }, [cine, sceneOn]);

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

  // The mark fades in with the copy. GSAP (not a CSS animation) so the browser
  // records the mark as painted when it actually shows: a compositor-only opacity
  // animation is first reported at the next main-thread paint, seconds later (LCP).
  useLayoutEffect(() => {
    const el = logoAnchorRef.current;
    if (!el || prefersReducedMotion()) return;
    const tw = gsap.fromTo(el, { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power1.out', clearProps: 'all' });
    return () => {
      tw.kill();
      gsap.set(el, { clearProps: 'all' });
    };
  }, [cine, wide]);

  // The hero's own decorative loops (stat pings, network nodes) pause once it is scrolled away.
  useEffect(() => (rootRef.current ? pauseWhenOffscreen(rootRef.current) : undefined), []);

  // Render the 3D scene (and cycle the role) only while the hero is on screen.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const io = new IntersectionObserver(
      ([e]) => {
        heroOnScreen.current = e.isIntersecting;
        if (cine) setActive(e.isIntersecting);
      },
      { rootMargin: '100px' }
    );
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
        // the copy is already on screen: the mark builds in its resting place above the
        // headline, and the WELCOME line (no free area that doesn't cover the copy) is not drawn
        brandState.anchors.logo = { x: l.left + l.width / 2 - s.left, y: l.top + l.height / 2 - s.top, w: l.width };
        brandState.anchors.introLogo = brandState.anchors.logo;
        brandState.anchors.title = null;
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
      if (e.pointerType !== 'mouse') return; // touch moves are scrolls: no lean, and no layout read per move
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

  /* ---- Scene 01 (3D): no intro build-up (no light trail, ring burst or WELCOME): the mark is simply there ---- */
  useLayoutEffect(() => {
    if (!cine || !go) return;
    introPlayed = true;
    finishIntro();
  }, [cine, go]);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;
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

      // the night lifts as the hero scrolls away (wide screens, where the hero fits the screen)
      if (wide) {
        const scrub = { trigger: root, start: 'top top', end: 'bottom top', scrub: 0.6 };
        gsap.fromTo('.hero-backdrop', { autoAlpha: 1 }, { autoAlpha: 0, ease: 'power1.in', scrollTrigger: scrub });
        gsap.fromTo('.hero-orbit', { autoAlpha: 1 }, { autoAlpha: 0, ease: 'power1.in', scrollTrigger: scrub });
        gsap.fromTo('.hero-lift', { y: 0, autoAlpha: 1 }, { y: -140, autoAlpha: 0, ease: 'power1.in', scrollTrigger: { ...scrub, end: 'bottom 25%' } });
      }
    }, root);
    return () => ctx.revert();
  }, [cine, wide]);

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
                {/* starts after load + a quiet moment; no WELCOME line (no intro), so no typeface or letter meshes */}
                {sceneOn && <BrandRevealScene active={active} low={low} />}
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
            <div ref={logoAnchorRef} className="hero-logo-anchor" aria-hidden="true">
              {/* static mark until the 3D one has rendered, then it hands over */}
              <BrandMark size={86} className={`hero-logo-ph${sceneReady ? ' is-gone' : ''}`} />
            </div>
          ) : cine ? (
            <div className="hero-compact-spacer" aria-hidden="true" />
          ) : (
            <HeroEmblem />
          )}

          <div>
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
              <Link href={MASTERCLASS_PATH} data-hero-copy className="hero-btn hero-btn--ghost pointer-events-auto">
                <span>Weekend Masterclass</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Reveal>

            {/* Proof points: three separate cards (ring · network · checklist), arriving one after another */}
            <Reveal start={HERO_START} delay={copyAt + 0.25} y={14} stagger={0.06} className="hero-stats" data-hero-copy>
              <HeroStats at={copyAt + 0.3} />
            </Reveal>

          </div>
        </div>

        {/* Scroll cue: a thin line, arrives with the content */}
        <a
          href="#gen-ai"
          onClick={scrollToNext}
          className="hero-scroll"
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
