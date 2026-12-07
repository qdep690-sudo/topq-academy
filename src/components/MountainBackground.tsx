/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TOPq Academy - MountainBackground Component
 * The site-wide, fixed mountain environment that sits behind all page content.
 *
 * One master GSAP timeline is scrubbed by a single document-level ScrollTrigger
 * (start: 0 → the Alumni section). 0% page scroll = base camp, 100% = summit:
 *  - the climber follows the trail <path> via MotionPathPlugin
 *  - the walked trail lights up via stroke-dashoffset on that same path
 *  - the camera (SVG viewBox) follows keyframes sampled from that same path:
 *    wide establishing shot → follows the climber → panorama at the summit
 *  - walk cycle, facing, milestones, sky, sun, clouds and parallax are timeline-driven
 * The climb is scrubbed (scrolling up plays it in reverse). On arrival at the
 * summit a short time-based celebration plays: the climber lifts the TOPq Academy flag
 * overhead, waves it for a few seconds and holds it aloft; scrolling back
 * down the mountain lowers it again.
 * Progress is published to the shared journey store for the top progress bar.
 */

import React, { useLayoutEffect, useMemo, useRef, useState, useEffect } from 'react';
import { gsap, ScrollTrigger, MotionPathPlugin, prefersReducedMotion } from '../lib/anim';
import { COURSE_STEPS, TRAIL_TOPICS } from '../data/journey';
import { setJourneyState } from '../lib/journeyProgress';
import { whenIdle } from '../lib/idle';

/* ------------------------------------------------------------------ */
/* World geometry (SVG user units)                                     */
/* ------------------------------------------------------------------ */

const WORLD_W = 1200;
const GROUND_TOP = 1985;
const GROUND_BOTTOM = 3600;

type Pt = [number, number];

const LEFT_RIDGE: Pt[] = [
  [-140, 2000], [60, 1750], [160, 1560], [230, 1420], [300, 1180], [380, 1000],
  [440, 820], [520, 560], [580, 380], [640, 190],
];
const RIGHT_RIDGE: Pt[] = [
  [640, 190], [700, 330], [760, 470], [830, 640], [900, 830], [980, 1040],
  [1060, 1290], [1140, 1560], [1250, 1800], [1340, 2000],
];

// Switchback trail anchor points, base camp → summit
const TRAIL_POINTS: Pt[] = [
  [600, 1960], [900, 1800], [360, 1640], [880, 1450], [420, 1260], [860, 1080],
  [490, 900], [780, 720], [570, 560], [700, 420], [620, 300], [640, 205],
];
// Trail anchor index of each of the six zone cairns
const ZONE_POINT_INDEX = [0, 2, 4, 6, 8, 11];

const WALK_STEPS = 150;
const CAM_SAMPLES = 120;

interface Segment { p1: Pt; c1: Pt; c2: Pt; p2: Pt }

/** Catmull-Rom spline through the points, as cubic Béziers. */
const toSegments = (pts: Pt[]): Segment[] => {
  const segs: Segment[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    segs.push({
      p1,
      c1: [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6],
      c2: [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6],
      p2,
    });
  }
  return segs;
};

const segmentsToPath = (segs: Segment[]) =>
  `M ${segs[0].p1[0]} ${segs[0].p1[1]} ` +
  segs.map((s) => `C ${s.c1[0]} ${s.c1[1]}, ${s.c2[0]} ${s.c2[1]}, ${s.p2[0]} ${s.p2[1]}`).join(' ');

const bezierPoint = (s: Segment, t: number): Pt => {
  const u = 1 - t;
  const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
  return [
    a * s.p1[0] + b * s.c1[0] + c * s.c2[0] + d * s.p2[0],
    a * s.p1[1] + b * s.c1[1] + c * s.c2[1] + d * s.p2[1],
  ];
};

const segmentLength = (s: Segment, steps = 48) => {
  let len = 0;
  let prev = s.p1;
  for (let i = 1; i <= steps; i++) {
    const p = bezierPoint(s, i / steps);
    len += Math.hypot(p[0] - prev[0], p[1] - prev[1]);
    prev = p;
  }
  return len;
};

const ridgeX = (ridge: Pt[], y: number) => {
  const pts = [...ridge].sort((a, b) => b[1] - a[1]);
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[i + 1];
    if (y <= y1 && y >= y2) return x1 + ((y - y1) / (y2 - y1)) * (x2 - x1);
  }
  return pts[pts.length - 1][0];
};

/** Deterministic PRNG so scenery is identical on every render. */
const mulberry32 = (seed: number) => () => {
  let t = (seed += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

/* Precomputed static geometry --------------------------------------- */

const SEGMENTS = toSegments(TRAIL_POINTS);
const TRAIL_D = segmentsToPath(SEGMENTS);

/**
 * Point on the trail at progress p (0–1, by length), computed in JS from cached
 * measurements. The ~360 samples the timeline needs cost ~2 s of main thread on a
 * slow phone through SVGPathElement.getPointAtLength; this takes a few ms.
 */
let trailRaw: ReturnType<typeof MotionPathPlugin.getRawPath> | null = null;
const trailPath = () => {
  if (!trailRaw) {
    trailRaw = MotionPathPlugin.getRawPath(TRAIL_D);
    MotionPathPlugin.cacheRawPathMeasurements(trailRaw);
  }
  return trailRaw;
};
const trailPointAt = (p: number) => {
  const { x, y } = MotionPathPlugin.getPositionOnPath(trailPath(), Math.min(1, Math.max(0, p)));
  return { x, y };
};
/** Trail length, from the same cached measurements (SVG getTotalLength() forces a layout). */
const trailLength = () => (trailPath() as unknown as { totalLength: number }).totalLength;
const SEG_LENGTHS = SEGMENTS.map((s) => segmentLength(s));
const TRAIL_TOTAL = SEG_LENGTHS.reduce((a, b) => a + b, 0);
const CUMULATIVE = SEG_LENGTHS.reduce<number[]>((acc, l) => [...acc, acc[acc.length - 1] + l], [0]);
/** Page progress at which the climber reaches each zone cairn. */
const ZONE_FRACTIONS = ZONE_POINT_INDEX.map((i) => CUMULATIVE[i] / TRAIL_TOTAL);
/** Page progress at which the climber reaches each course signpost. */
const COURSE_FRACTIONS = COURSE_STEPS.map((c) => CUMULATIVE[c.point] / TRAIL_TOTAL);

/** Course step reached for a given climb progress. Uses the same threshold as the
 *  signpost highlight in the timeline (f - 0.004), so the count changes exactly
 *  when a "STEP 0x" board lights up. */
const stepAt = (p: number) => {
  let step = 0;
  COURSE_FRACTIONS.forEach((f, i) => {
    if (p >= f - 0.004) step = i + 1;
  });
  return { step, stepName: step ? COURSE_STEPS[step - 1].name : '' };
};

const MOUNTAIN_D =
  `M ${LEFT_RIDGE.map((p) => p.join(' ')).join(' L ')} L ${RIGHT_RIDGE.slice(1).map((p) => p.join(' ')).join(' L ')} L 1340 2100 L -140 2100 Z`;

const LIT_FACE_D =
  'M 640 190 L 700 330 L 760 470 L 830 640 L 900 830 L 980 1040 L 1060 1290 L 1140 1560 L 1250 1800 L 1340 2000 L 1340 2100 L 900 2100 L 940 1720 L 850 1330 L 800 960 L 730 640 L 690 420 Z';

const SHADOW_FACETS = [
  'M 380 1000 L 440 820 L 470 940 L 430 1120 Z',
  'M 230 1420 L 300 1180 L 330 1330 L 290 1520 Z',
  'M 520 560 L 580 380 L 590 520 L 560 660 Z',
  'M 60 1750 L 160 1560 L 200 1700 L 140 1880 Z',
];

const SNOW_D = (() => {
  const lx = ridgeX(LEFT_RIDGE, 540);
  const rx = ridgeX(RIGHT_RIDGE, 600);
  return `M ${lx} 540 L 520 560 L 580 380 L 640 190 L 700 330 L 760 470 L ${rx} 600 L 790 560 L 750 610 L 712 548 L 668 615 L 628 552 L 590 604 L 552 548 Z`;
})();

// Secondary peaks flanking the main massif (world space, behind it)
const FLANK_PEAKS_D =
  'M -1400 2000 L -900 1250 L -700 1420 L -420 980 L -180 1300 L 40 1500 L 200 2000 Z ' +
  'M 1100 2000 L 1300 1380 L 1520 1120 L 1760 1380 L 1980 1020 L 2300 1500 L 2600 2000 Z';

const FAR_RANGE_A =
  'M0 600 L0 380 L120 300 L210 340 L330 230 L450 320 L560 260 L700 350 L820 210 L960 330 L1080 270 L1200 340 L1330 240 L1460 320 L1600 280 L1600 600 Z';
const FAR_RANGE_B =
  'M0 600 L0 430 L150 360 L260 420 L400 330 L520 410 L640 370 L780 450 L900 360 L1040 430 L1160 350 L1300 440 L1440 380 L1600 430 L1600 600 Z';

interface Tree { x: number; y: number; h: number; tone: number }
interface Rock { x: number; y: number; s: number }
interface StarDot { x: number; y: number; r: number; o: number }

/* Theme palettes ---------------------------------------------------- */

const PALETTE = {
  light: {
    skyBase: 'linear-gradient(to bottom, #b9cfe6 0%, #d6e2ee 45%, #efe6dc 80%, #f6dcc4 100%)',
    skyDay: 'linear-gradient(to bottom, #6f9fd3 0%, #a9c7e6 45%, #dfe9f2 80%, #f3e3cf 100%)',
    skyGold: 'linear-gradient(to bottom, #7f9ccc 0%, #c7b3c6 34%, #f0b48a 66%, #ffd49a 100%)',
    rock: ['#8d9bb6', '#64728f', '#3f4a61'],
    farA: ['#9fb0cf', '#d3dbea'],
    farB: ['#7486a9', '#b1bdd4'],
    flank: '#7a89a6',
    trees: ['#2c5244', '#356150'],
    ground: ['#3b6150', '#284638', '#1b3128'],
    cloud: '#ffffff',
  },
  dark: {
    skyBase: 'linear-gradient(to bottom, #070d1d 0%, #13213f 42%, #33406a 78%, #6f6080 100%)',
    skyDay: 'linear-gradient(to bottom, #12264a 0%, #2b4676 48%, #59678f 82%, #8f7a8e 100%)',
    skyGold: 'linear-gradient(to bottom, #1a2850 0%, #574f80 36%, #c97a59 70%, #f2a65e 100%)',
    rock: ['#4d5b77', '#323d53', '#1d2534'],
    farA: ['#5b6b8e', '#8592b0'],
    farB: ['#3c4a68', '#66749a'],
    flank: '#3a4762',
    trees: ['#14302a', '#1b3b32'],
    ground: ['#1d362f', '#11231e', '#0a1512'],
    cloud: '#dfe3ee',
  },
};

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

interface MountainBackgroundProps {
  isDark: boolean;
}

export const MountainBackground: React.FC<MountainBackgroundProps> = ({ isDark }) => {
  const [reduced] = useState(() => prefersReducedMotion());
  const [buildKey, setBuildKey] = useState(0);
  const pal = isDark ? PALETTE.dark : PALETTE.light;

  const rootRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<SVGSVGElement | null>(null);
  const trailRef = useRef<SVGPathElement | null>(null);
  const trailWalkRef = useRef<SVGPathElement | null>(null);
  const trailShadowRef = useRef<SVGPathElement | null>(null);
  const climberRef = useRef<SVGGElement | null>(null);
  const climberScaleRef = useRef<SVGGElement | null>(null);
  const climberFlipRef = useRef<SVGGElement | null>(null);
  const legFrontRef = useRef<SVGGElement | null>(null);
  const legBackRef = useRef<SVGGElement | null>(null);
  const armRef = useRef<SVGGElement | null>(null);
  const raiseArmRef = useRef<SVGGElement | null>(null);
  const flagSwingRef = useRef<SVGGElement | null>(null);
  const bodyRef = useRef<SVGGElement | null>(null);
  const flagRef = useRef<SVGGElement | null>(null);
  const nightRef = useRef<SVGPathElement | null>(null);
  const warmRef = useRef<SVGPathElement | null>(null);
  const baseFogRef = useRef<SVGGElement | null>(null);
  const worldCloudsRef = useRef<SVGGElement | null>(null);
  const markerDotRefs = useRef<(SVGCircleElement | null)[]>([]);
  const coursesRef = useRef<SVGGElement | null>(null);
  const courseBoardRefs = useRef<(SVGRectElement | null)[]>([]);
  const courseStepRefs = useRef<(SVGTextElement | null)[]>([]);
  const markerFlagRefs = useRef<(SVGPathElement | null)[]>([]);

  const skyDayRef = useRef<HTMLDivElement | null>(null);
  const skyGoldRef = useRef<HTMLDivElement | null>(null);
  const starsRef = useRef<HTMLDivElement | null>(null);
  const sunRef = useRef<HTMLDivElement | null>(null);
  const farARef = useRef<HTMLDivElement | null>(null);
  const farBRef = useRef<HTMLDivElement | null>(null);
  const cloudSeaRef = useRef<HTMLDivElement | null>(null);
  const nightTintRef = useRef<HTMLDivElement | null>(null);
  const veilRef = useRef<HTMLDivElement | null>(null);

  /* Deterministic scenery ------------------------------------------ */
  const { treeD, rockD, stars } = useMemo(() => {
    const rnd = mulberry32(20260611);
    const trees: Tree[] = [];
    for (let i = 0; i < 150; i++) {
      const y = 1330 + rnd() * 690;
      const lx = ridgeX(LEFT_RIDGE, Math.min(y, 1999)) + 24;
      const rx = ridgeX(RIGHT_RIDGE, Math.min(y, 1999)) - 24;
      trees.push({ x: lerp(lx, rx, rnd()), y, h: 22 + ((y - 1330) / 690) * 34 + rnd() * 10, tone: rnd() });
    }
    // Valley forest across the wide establishing shot (kept clear of base camp)
    for (let i = 0; i < 220; i++) {
      const y = 2030 + rnd() * 1000;
      const x = -1800 + rnd() * 4800;
      if (Math.abs(x - 540) < 150 && y < 2130) continue;
      trees.push({ x, y, h: 46 + rnd() * 40 + ((y - 2030) / 1000) * 50, tone: rnd() });
    }
    trees.sort((a, b) => a.y - b.y);
    const rocks: Rock[] = [];
    for (let i = 0; i < 46; i++) {
      const y = 640 + rnd() * 760;
      const lx = ridgeX(LEFT_RIDGE, y) + 30;
      const rx = ridgeX(RIGHT_RIDGE, y) - 30;
      rocks.push({ x: lerp(lx, rx, rnd()), y, s: 6 + rnd() * 14 });
    }
    const stars: StarDot[] = Array.from({ length: 90 }, () => ({
      x: rnd() * 100,
      y: rnd() * 60,
      r: 0.6 + rnd() * 1.3,
      o: 0.35 + rnd() * 0.65,
    }));
    // The camera moves by changing the world's viewBox, so every element in it is
    // re-recorded for paint on each scroll frame. ~420 separate tree and rock paths
    // become three: one path per tree tone and one for the rocks (same shapes).
    const treeD: [string, string] = ['', ''];
    for (const { x, y, h: th, tone } of trees) {
      treeD[tone > 0.5 ? 0 : 1] += `M${x} ${y - th}L${x + th * 0.3} ${y - th * 0.42}L${x + th * 0.17} ${y - th * 0.42}L${x + th * 0.4} ${y}L${x - th * 0.4} ${y}L${x - th * 0.17} ${y - th * 0.42}L${x - th * 0.3} ${y - th * 0.42}Z`;
    }
    const rockD = rocks
      .map((r) => `M${r.x - r.s} ${r.y}L${r.x - r.s * 0.6} ${r.y - r.s * 0.7}L${r.x + r.s * 0.2} ${r.y - r.s * 0.9}L${r.x + r.s} ${r.y - r.s * 0.2}L${r.x + r.s * 0.8} ${r.y}Z`)
      .join('');
    return { treeD, rockD, stars };
  }, []);

  /* Rebuild the timeline when the viewport changes shape ----------- */
  useEffect(() => {
    let lastW = window.innerWidth;
    let lastH = window.innerHeight;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    let t = 0;
    const onResize = () => {
      window.clearTimeout(t);
      t = window.setTimeout(() => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        // Touch devices: ignore URL-bar height changes; rebuild on width/orientation only
        if (w !== lastW || (!coarse && Math.abs(h - lastH) > 80)) {
          lastW = w;
          lastH = h;
          setBuildKey((k) => k + 1);
        }
      }, 200);
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  /* Keep the document-level trigger's 'max' end in sync with content height
     (accordions, async data, route changes) */
  useEffect(() => {
    let lastHeight = document.documentElement.scrollHeight;
    let t = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(t);
      t = window.setTimeout(() => {
        const hgt = document.documentElement.scrollHeight;
        if (Math.abs(hgt - lastHeight) > 2) {
          lastHeight = hgt;
          ScrollTrigger.refresh();
        }
      }, 250);
    });
    ro.observe(document.body);
    return () => {
      window.clearTimeout(t);
      ro.disconnect();
    };
  }, []);

  /* Build the master timeline ---------------------------------------- */
  useLayoutEffect(() => {
    const root = rootRef.current;
    const world = worldRef.current;
    const trail = trailRef.current;
    if (!root || !world || !trail) return;

    const w = window.innerWidth;
    const h = window.innerHeight;
    const aspect = w / h;
    const portrait = h > w;
    const isMobile = w < 640;
    const isTablet = w < 1024;

    // Composition: on landscape screens the mountain sits right of the content's
    // reading line; on portrait it is centred.
    const anchorX = portrait ? 0.5 : isTablet ? 0.62 : 0.7;
    const followK = isMobile ? 0.6 : 0.35;
    const followAnchorY = portrait ? 0.42 : 0.55;
    const spanWide = portrait ? 2450 : 2350; // establishing shot: whole massif
    const spanFollow = isMobile ? 1600 : isTablet ? 1500 : 1350;
    const spanSummit = portrait ? 2150 : 2000;
    const climberScale = isMobile ? 1.9 : isTablet ? 1.6 : 1.35;
    const labelsVisible = !isMobile;

    // +1%: the JS-measured length runs ~0.2% short of the browser's, and the walked-trail
    // dash must cover (and its gap hide) the whole path
    const L = trailLength() * 1.01;

    /** Camera rectangle for a climb progress p, derived from the trail point at p. */
    const cameraAt = (p: number) => {
      const pt = trailPointAt(p);
      const follow = smoothstep(0, 0.16, p) * (1 - smoothstep(0.84, 1, p));
      const span = lerp(p < 0.5 ? spanWide : spanSummit, spanFollow, follow);
      // Wide framing centres the massif; summit framing keeps the peak high on screen
      const wideCx = WORLD_W / 2;
      // Summit panorama: peak sits about a third down the screen, in the open window above the footer
      const wideCy = p < 0.5 ? 1060 : 520;
      const wideAy = 0.5;
      const cx = lerp(wideCx, WORLD_W / 2 + (pt.x - WORLD_W / 2) * followK, follow);
      const cy = lerp(wideCy, pt.y, follow);
      const ay = lerp(wideAy, followAnchorY, follow);
      const vw = span * aspect;
      const x = cx - vw * anchorX;
      const y = clamp(cy - span * ay, -400, GROUND_BOTTOM - span);
      return { x, y, w: vw, h: span };
    };

    const cam = { ...cameraAt(0) };
    let lastPub = -1;

    const publish = (p: number) => {
      const r = Math.round(p * 1000) / 1000;
      if (r === lastPub) return;
      lastPub = r;
      setJourneyState({ progress: r, ...stepAt(p) });
    };

    // the summit celebration runs outside the scrubbed timeline; killed on cleanup
    const celebration = { tl: null as gsap.core.Timeline | null };
    /** Climber facing (+1 right / -1 left); set at mount, then flipped by the timeline. */
    let facing = 1;
    const ctx = gsap.context(() => {
      /* Static per-layout setup */
      const pxPerUnitMid = h / spanFollow;
      const px = (v: number) => v / pxPerUnitMid;
      gsap.set(trailRef.current, { attr: { 'stroke-width': px(1.8) } });
      gsap.set(trailShadowRef.current, { attr: { 'stroke-width': px(6) } });
      gsap.set(trailWalkRef.current, {
        attr: { 'stroke-width': px(3.4), 'stroke-dasharray': L, 'stroke-dashoffset': L },
      });
      gsap.set(climberScaleRef.current, { scale: climberScale, svgOrigin: '0 0' });
      gsap.set(flagSwingRef.current, { svgOrigin: '5 -92' });
      gsap.set(raiseArmRef.current, { svgOrigin: '1 -31', rotation: 70 }); // flag held low until the summit
      gsap.set(legFrontRef.current, { svgOrigin: '0 -17' });
      gsap.set(legBackRef.current, { svgOrigin: '0 -17' });
      gsap.set(armRef.current, { svgOrigin: '1 -31' });
      markerDotRefs.current.forEach((el, i) =>
        gsap.set(el, { attr: { r: i === 0 ? 7 : 5, fill: i === 0 ? '#FF6A13' : '#e8ecf3' } })
      );
      markerFlagRefs.current.forEach((el, i) => gsap.set(el, { attr: { fill: i === 0 ? '#FF6A13' : '#9aa6bb' } }));
      // Course signposts follow the zone labels: on phones they'd be cut off at the screen edge
      if (coursesRef.current) coursesRef.current.style.display = labelsVisible ? '' : 'none';
      courseBoardRefs.current.forEach((el) => gsap.set(el, { attr: { stroke: 'rgba(255,255,255,0.35)' } }));
      courseStepRefs.current.forEach((el) => gsap.set(el, { attr: { fill: '#9aa6bb' } }));
      gsap.set(coursesRef.current, { opacity: 0 });

      const p0 = trailPointAt(0);
      const pA = trailPointAt(0.01);
      facing = pA.x >= p0.x ? 1 : -1;
      gsap.set(climberFlipRef.current, { scaleX: facing, svgOrigin: '0 0' });
      // A scrubbed timeline doesn't render until the first scroll: place the climber
      // at base camp explicitly so the first frame is already correct.
      gsap.set(climberRef.current, { x: p0.x, y: p0.y });

      if (reduced) {
        // Static establishing shot; the climber waits at base camp. Progress is
        // still published (instantly, no scrub) for the top progress bar.
        gsap.set([skyDayRef.current, skyGoldRef.current, sunRef.current, flagRef.current], { opacity: 0 });
        world.setAttribute('viewBox', `${cam.x} ${cam.y} ${cam.w} ${cam.h}`);
        ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (self) => publish(self.progress), onRefresh: (self) => publish(self.progress) });
        return;
      }

      gsap.set(sunRef.current, { yPercent: 170, opacity: 0 });
      gsap.set([skyDayRef.current, skyGoldRef.current], { opacity: 0 });
      gsap.set(warmRef.current, { opacity: 0 });
      gsap.set(veilRef.current, { opacity: 1 });

      // First frame: the establishing shot at base camp (the master timeline's
      // progress-0 state), so nothing changes when the timeline arrives.
      world.setAttribute('viewBox', `${cam.x.toFixed(2)} ${cam.y.toFixed(2)} ${cam.w.toFixed(2)} ${cam.h.toFixed(2)}`);
      publish(0);
    }, root);

    /* The master timeline takes ~0.2 s to build on a desktop and ~1 s on a slow
       phone (path sampling, camera keyframes, walk cycle), so it is built at the
       first idle moment after the page has loaded rather than before its first
       paint. Until then the static setup above already shows progress 0. */
    const cancelBuild = reduced
      ? () => {}
      : whenIdle(
          () => {
            ctx.add(() => {
          /* Summit celebration (time-based, not scrubbed): lift the flag, then keep waving */
          let waving = false;
          const startWave = () => {
            waving = true;
            celebration.tl?.kill();
            celebration.tl = gsap
              .timeline()
              .to(raiseArmRef.current, { rotation: -14, duration: 0.85, ease: 'back.out(1.5)' })
              .to(flagSwingRef.current, { skewY: -6, duration: 0.4, ease: 'power2.out' }, '<0.3')
              // ~8 s of waving, then the flag is held aloft (an even number of yoyo legs ends
              // on the raised pose). A wave that never ended re-rendered the whole mountain
              // SVG every frame for as long as the visitor stayed at the summit (the footer).
              .to(raiseArmRef.current, { rotation: 10, duration: 0.75, ease: 'sine.inOut', repeat: 9, yoyo: true })
              .to(flagSwingRef.current, { skewY: 8, duration: 0.55, ease: 'sine.inOut', repeat: 13, yoyo: true }, '<');
          };
          const stopWave = () => {
            waving = false;
            celebration.tl?.kill();
            celebration.tl = gsap
              .timeline()
              .to(raiseArmRef.current, { rotation: 70, duration: 0.45, ease: 'power2.in' })
              .to(flagSwingRef.current, { skewY: 0, duration: 0.3 }, '<');
          };

          const render = () => {
            const p = tl.progress();
            if (p >= 0.975 && !waving) startWave();
            else if (p < 0.955 && waving) stopWave();
            world.setAttribute('viewBox', `${cam.x.toFixed(2)} ${cam.y.toFixed(2)} ${cam.w.toFixed(2)} ${cam.h.toFixed(2)}`);
            // Parallax: distant layers sink slowly as we gain height
            if (farARef.current) farARef.current.style.transform = `translate3d(0, ${(p * h * 0.1).toFixed(1)}px, 0)`;
            if (farBRef.current) farBRef.current.style.transform = `translate3d(0, ${(p * h * 0.18).toFixed(1)}px, 0)`;
            if (cloudSeaRef.current) {
              cloudSeaRef.current.style.transform = `translate3d(${(-p * w * 0.06).toFixed(1)}px, ${(p * h * 0.04).toFixed(1)}px, 0)`;
            }
            worldCloudsRef.current?.setAttribute('transform', `translate(${(p * 180).toFixed(1)} 0)`);
            publish(p);
          };

          /* Master timeline: one document-level trigger. The climb completes as the
             Alumni section reaches the middle of the screen (the summit), then holds
             there through the rest of the page. Pages without it fall back to the
             site footer, then the full document. Re-evaluated on refresh. */
          const climbEnd = () => {
            const max = ScrollTrigger.maxScroll(window);
            const alumni = document.getElementById('alumni');
            if (alumni) {
              const top = alumni.getBoundingClientRect().top + window.scrollY;
              return clamp(top - window.innerHeight * 0.5, window.innerHeight, max);
            }
            const footer = document.querySelector('footer.panel-invert');
            if (!footer) return max;
            const footerTop = footer.getBoundingClientRect().top + window.scrollY;
            return clamp(footerTop - window.innerHeight * 0.6, window.innerHeight, max);
          };

          const tl = gsap.timeline({
            defaults: { ease: 'none' },
            onUpdate: render,
            scrollTrigger: {
              start: 0,
              end: climbEnd,
              scrub: 0.6,
              // measure after the page's pinned sections have added their scroll space
              refreshPriority: -1,
              // A refresh (route change, content resize) can interrupt the scrub's
              // catch-up tween mid-way; snap straight to the true scroll progress.
              onRefresh: (self) => {
                self.animation?.progress(self.progress);
              },
            },
          });

          /* 1. Climber follows the trail path */
          tl.to(climberRef.current, { motionPath: { path: trail, autoRotate: false }, duration: 1 }, 0);

          /* 2. Walked trail lights up behind the climber (same path, same progress) */
          tl.to(trailWalkRef.current, { attr: { 'stroke-dashoffset': 0 }, duration: 1 }, 0);

          /* 3. Camera keyframes sampled from the same path */
          for (let i = 1; i <= CAM_SAMPLES; i++) {
            const c = cameraAt(i / CAM_SAMPLES);
            tl.to(cam, { x: c.x, y: c.y, w: c.w, h: c.h, duration: 1 / CAM_SAMPLES }, (i - 1) / CAM_SAMPLES);
          }

          /* 4. Facing flips at each switchback (derived from the path) */
          const FACE_SAMPLES = 240;
          let prev = trailPointAt(0);
          for (let i = 1; i <= FACE_SAMPLES; i++) {
            const p = trailPointAt(i / FACE_SAMPLES);
            const dx = p.x - prev.x;
            prev = p;
            if (Math.abs(dx) < 1) continue;
            const dir = dx > 0 ? 1 : -1;
            if (dir !== facing) {
              tl.set(climberFlipRef.current, { scaleX: dir }, (i - 1) / FACE_SAMPLES);
              facing = dir;
            }
          }

          /* 5. Walk cycle: repeats inside the timeline → scrubbed, never autoplayed */
          // The walk stops at 0.95 so the climber stands still at the summit
          const WALK_END = 0.95;
          const step = WALK_END / WALK_STEPS;
          tl.fromTo(legFrontRef.current, { rotation: -24 }, { rotation: 24, duration: step, repeat: WALK_STEPS - 1, yoyo: true, ease: 'sine.inOut', immediateRender: false }, 0);
          tl.fromTo(legBackRef.current, { rotation: 24 }, { rotation: -24, duration: step, repeat: WALK_STEPS - 1, yoyo: true, ease: 'sine.inOut', immediateRender: false }, 0);
          tl.fromTo(armRef.current, { rotation: 14 }, { rotation: -10, duration: step, repeat: WALK_STEPS - 1, yoyo: true, ease: 'sine.inOut', immediateRender: false }, 0);
          tl.fromTo(bodyRef.current, { y: 0 }, { y: -1.4, duration: step / 2, repeat: WALK_STEPS * 2 - 1, yoyo: true, ease: 'sine.inOut', immediateRender: false }, 0);

          /* 6. Zone cairns light up as the climber passes them */
          ZONE_FRACTIONS.forEach((f, i) => {
            if (i === 0) return;
            tl.to(markerDotRefs.current[i], { attr: { r: 7, fill: '#FF6A13' }, duration: 0.008 }, f - 0.004);
            tl.to(markerFlagRefs.current[i], { attr: { fill: '#FF6A13' }, duration: 0.008 }, f - 0.004);
          });

          /* 6b. Course signposts light up step by step as the climber reaches them */
          COURSE_FRACTIONS.forEach((f, i) => {
            tl.to(courseBoardRefs.current[i], { attr: { stroke: '#FF6A13' }, duration: 0.008 }, f - 0.004);
            tl.to(courseStepRefs.current[i], { attr: { fill: '#FF6A13' }, duration: 0.008 }, f - 0.004);
          });

          /* 7. On arrival the climber stops, raises an arm and the flag rises */
          tl.to(legFrontRef.current, { rotation: 0, duration: 0.01 }, WALK_END);
          tl.to(legBackRef.current, { rotation: 0, duration: 0.01 }, WALK_END);
          tl.to(bodyRef.current, { y: 0, duration: 0.01 }, WALK_END);
          tl.set(climberFlipRef.current, { scaleX: 1 }, WALK_END);
          tl.to(armRef.current, { opacity: 0, duration: 0.01 }, WALK_END);
          /* The flag arm appears, holding the flag low; the lift and the wave are the
             time-based celebration above (render() starts it on arrival) */
          tl.to(raiseArmRef.current, { opacity: 1, duration: 0.005 }, WALK_END);

          /* 7b. Course signposts fade in once zoomed in on the climber, out for the panorama */
          tl.to(coursesRef.current, { opacity: 1, duration: 0.08 }, 0.06);
          tl.to(coursesRef.current, { opacity: 0, duration: 0.06 }, 0.9);

          /* 8. Atmosphere: dawn → day → sunrise gold at the summit */
          tl.to(veilRef.current, { opacity: 0, duration: 0.06 }, 0.01);
          tl.to(starsRef.current, { opacity: 0, duration: 0.3 }, 0.05);
          tl.to(nightTintRef.current, { opacity: 0, duration: 0.4 }, 0);
          tl.to(nightRef.current, { opacity: 0, duration: 0.4 }, 0);
          tl.to(skyDayRef.current, { opacity: 1, duration: 0.3 }, 0.12);
          tl.to(skyGoldRef.current, { opacity: 1, duration: 0.35 }, 0.62);
          tl.to(sunRef.current, { yPercent: -4, opacity: 1, duration: 0.45 }, 0.55);
          tl.to(warmRef.current, { opacity: 0.5, duration: 0.45 }, 0.52);
          tl.to(baseFogRef.current, { opacity: 0, duration: 0.14 }, 0.03);

          render();
            });
            ScrollTrigger.refresh();
          },
          // after the page's load event, so it never competes with the hero's entrance
          { timeout: 2500 }
        );

    ScrollTrigger.refresh();
    // Re-measure once the route's enter transition has settled
    const settle = window.setTimeout(() => ScrollTrigger.refresh(), 700);

    return () => {
      cancelBuild();
      window.clearTimeout(settle);
      celebration.tl?.kill();
      ctx.revert();
    };
  }, [reduced, buildKey]);

  /* ------------------------------------------------------------------ */
  /* Scene                                                               */
  /* ------------------------------------------------------------------ */

  const summit = TRAIL_POINTS[TRAIL_POINTS.length - 1];
  const cairns = ZONE_POINT_INDEX.map((i) => TRAIL_POINTS[i]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="fixed inset-x-0 top-0 h-[100lvh] z-0 pointer-events-none overflow-hidden select-none"
    >
      {/* Sky (cross-faded by the timeline; colours follow the site theme) */}
      <div className="absolute inset-0 transition-[background] duration-500" style={{ background: pal.skyBase }} />
      <div ref={skyDayRef} className="absolute inset-0" style={{ background: pal.skyDay }} />
      <div ref={skyGoldRef} className="absolute inset-0" style={{ background: pal.skyGold }} />

      {/* Stars (night theme only) */}
      <div ref={starsRef} className="absolute inset-0" style={{ display: isDark ? undefined : 'none' }}>
        <svg className="w-full h-full">
          {stars.map((s, i) => (
            <circle key={i} cx={`${s.x}%`} cy={`${s.y}%`} r={s.r} fill="#fff" opacity={s.o} />
          ))}
        </svg>
      </div>

      {/* Rising sun */}
      <div
        ref={sunRef}
        className="absolute left-[62%] top-[6%] w-[36vmin] h-[36vmin] -translate-x-1/2 rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(255,244,214,1) 0%, rgba(255,196,110,0.95) 22%, rgba(255,140,60,0.45) 46%, rgba(255,120,40,0) 70%)',
        }}
      />

      {/* Distant ranges */}
      <div ref={farARef} className="absolute -left-[10%] w-[120%] bottom-[16%] h-[42%] will-change-transform">
        <svg viewBox="0 0 1600 600" preserveAspectRatio="none" className="w-full h-full">
          <defs>
            <linearGradient id="mb-farA" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={pal.farA[0]} />
              <stop offset="100%" stopColor={pal.farA[1]} />
            </linearGradient>
          </defs>
          <path d={FAR_RANGE_A} fill="url(#mb-farA)" opacity="0.85" />
        </svg>
      </div>
      <div ref={farBRef} className="absolute -left-[10%] w-[120%] bottom-[6%] h-[40%] will-change-transform">
        <svg viewBox="0 0 1600 600" preserveAspectRatio="none" className="w-full h-full">
          <defs>
            <linearGradient id="mb-farB" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={pal.farB[0]} />
              <stop offset="100%" stopColor={pal.farB[1]} />
            </linearGradient>
          </defs>
          <path d={FAR_RANGE_B} fill="url(#mb-farB)" />
        </svg>
      </div>

      {/* Sea of clouds (static raster, moved only by transform) */}
      <div ref={cloudSeaRef} className="absolute -left-[20%] w-[140%] -bottom-[8%] h-[38%] will-change-transform">
        <svg viewBox="0 0 1600 400" preserveAspectRatio="none" className="w-full h-full">
          <defs>
            <filter id="mb-soft" x="-20%" y="-50%" width="140%" height="200%">
              <feGaussianBlur stdDeviation="14" />
            </filter>
          </defs>
          <g filter="url(#mb-soft)" fill={pal.cloud} opacity="0.9">
            <ellipse cx="160" cy="250" rx="260" ry="90" />
            <ellipse cx="480" cy="270" rx="300" ry="100" />
            <ellipse cx="820" cy="240" rx="320" ry="95" />
            <ellipse cx="1160" cy="265" rx="300" ry="105" />
            <ellipse cx="1470" cy="245" rx="260" ry="90" />
            <rect x="0" y="280" width="1600" height="140" />
          </g>
        </svg>
      </div>

      {/* Night tint over the distant backdrop (dark theme only) */}
      <div
        ref={nightTintRef}
        className="absolute inset-0 bg-[#0a1226]"
        style={{ opacity: 0.45, display: isDark ? undefined : 'none' }}
      />

      {/* World: the climbable mountain (camera = viewBox) */}
      <svg
        ref={worldRef}
        className="absolute inset-0 w-full h-full"
        viewBox="-1300 -100 4100 2350"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="mb-rock" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={pal.rock[0]} />
            <stop offset="55%" stopColor={pal.rock[1]} />
            <stop offset="100%" stopColor={pal.rock[2]} />
          </linearGradient>
          <linearGradient id="mb-lit" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#c3cee2" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#5a6884" stopOpacity="0.15" />
          </linearGradient>
          <linearGradient id="mb-warm" x1="0" y1="0" x2="1" y2="0.4">
            <stop offset="0%" stopColor="#ffb36b" stopOpacity="0" />
            <stop offset="70%" stopColor="#ffa257" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#ffc98a" stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id="mb-snow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#d7e0ee" />
          </linearGradient>
          <linearGradient id="mb-ground" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={pal.ground[0]} />
            <stop offset="30%" stopColor={pal.ground[1]} />
            <stop offset="100%" stopColor={pal.ground[2]} />
          </linearGradient>
          <linearGradient id="mb-walk" gradientUnits="userSpaceOnUse" x1="0" y1="2000" x2="0" y2="200">
            <stop offset="0%" stopColor="#FF6A13" />
            <stop offset="100%" stopColor="#FFC24B" />
          </linearGradient>
          {/* Soft-edged clouds without filters: cheap to redraw while the camera moves */}
          <radialGradient id="mb-puff">
            <stop offset="0%" stopColor={pal.cloud} stopOpacity="0.9" />
            <stop offset="60%" stopColor={pal.cloud} stopOpacity="0.45" />
            <stop offset="100%" stopColor={pal.cloud} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Flanking peaks */}
        <path d={FLANK_PEAKS_D} fill={pal.flank} opacity="0.85" />

        {/* Massif */}
        <path d={MOUNTAIN_D} fill="url(#mb-rock)" />
        <path d={LIT_FACE_D} fill="url(#mb-lit)" />
        {SHADOW_FACETS.map((d, i) => (
          <path key={i} d={d} fill="#161d2b" opacity="0.3" />
        ))}
        <path d="M 640 190 L 690 420 L 730 640 L 800 960 L 850 1330 L 940 1720" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="2" />
        <path d={SNOW_D} fill="url(#mb-snow)" />
        <path d="M 640 190 L 668 615 L 700 330 Z" fill="#c4d0e2" opacity="0.6" />

        {/* Sunrise light, and pre-dawn shade in the night theme */}
        <path ref={warmRef} d={MOUNTAIN_D} fill="url(#mb-warm)" style={{ mixBlendMode: 'soft-light' }} />
        <path ref={nightRef} d={MOUNTAIN_D} fill="#070c18" style={{ opacity: 0.4, display: isDark ? undefined : 'none' }} />

        {/* Valley floor */}
        <path d={`M -5000 ${GROUND_TOP} Q 600 1925 6200 ${GROUND_TOP} L 6200 ${GROUND_BOTTOM} L -5000 ${GROUND_BOTTOM} Z`} fill="url(#mb-ground)" />

        {/* Rocks and forest */}
        <path d={rockD} fill="#8592ab" opacity="0.5" />
        <path d={treeD[0]} fill={pal.trees[0]} />
        <path d={treeD[1]} fill={pal.trees[1]} />

        {/* Base camp */}
        <g transform="translate(500 1968)">
          <path d="M -34 0 L 0 -40 L 34 0 Z" fill="#c2410c" />
          <path d="M -8 0 L 0 -14 L 8 0 Z" fill="#431407" />
        </g>

        {/* Trail */}
        <path ref={trailShadowRef} d={TRAIL_D} fill="none" stroke="rgba(10,14,24,0.3)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="6" />
        <path ref={trailRef} d={TRAIL_D} fill="none" stroke="rgba(255,255,255,0.6)" strokeDasharray="7 9" strokeLinecap="round" strokeWidth="2" />
        <path ref={trailWalkRef} d={TRAIL_D} fill="none" stroke="url(#mb-walk)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.4" />

        {/* Zone cairns */}
        {cairns.map(([x, y], i) => (
          <g key={`m${i}`}>
            <line x1={x} y1={y} x2={x} y2={y - 34} stroke="#e8ecf3" strokeWidth="2" />
            <path ref={(el) => { markerFlagRefs.current[i] = el; }} d={`M ${x} ${y - 34} L ${x + 20} ${y - 28} L ${x} ${y - 22} Z`} fill="#9aa6bb" />
            <circle ref={(el) => { markerDotRefs.current[i] = el; }} cx={x} cy={y} r={5} fill="#e8ecf3" stroke="rgba(10,14,24,0.5)" strokeWidth="2" />
          </g>
        ))}
        {/* Course signposts: the learning steps on the way to the summit */}
        <g ref={coursesRef}>
          {/* Topic labels at the cairns */}
          {cairns.map(([x, y], i) => {
            const left = x < WORLD_W / 2;
            const topic = TRAIL_TOPICS[i];
            return (
              <g key={`t${i}`} transform={`translate(${left ? x - 18 : x + 26} ${y - 24})`} textAnchor={left ? 'end' : 'start'}>
                <text fontSize="17" fontFamily="JetBrains Mono, monospace" letterSpacing="2.5" fill="rgba(255,255,255,0.9)" fontWeight="600" paintOrder="stroke" stroke="rgba(10,14,24,0.45)" strokeWidth="3">
                  {topic.name.toUpperCase()}
                </text>
                <text y="21" fontSize="15" fontFamily="JetBrains Mono, monospace" fill="#FFB547" paintOrder="stroke" stroke="rgba(10,14,24,0.45)" strokeWidth="3">
                  {topic.note}
                </text>
              </g>
            );
          })}
          {COURSE_STEPS.map((c, i) => {
            const [x, y] = TRAIL_POINTS[c.point];
            const right = c.point !== 10; // the last one sits left, clear of the summit label
            const w = Math.round(c.name.length * 10.6 + 30);
            const bx = right ? x + 22 : x - 22 - w;
            const by = y - 84;
            return (
              <g key={`c${i}`}>
                <line x1={x + (right ? 12 : -12)} y1={y + 2} x2={x + (right ? 12 : -12)} y2={by + 58} stroke="#7a5a3a" strokeWidth="3" strokeLinecap="round" />
                <rect ref={(el) => { courseBoardRefs.current[i] = el; }} x={bx} y={by} width={w} height={58} rx={8} fill="rgba(10,14,24,0.72)" strokeWidth="2" />
                <text ref={(el) => { courseStepRefs.current[i] = el; }} x={bx + 14} y={by + 22} fontSize="13" fontFamily="JetBrains Mono, monospace" letterSpacing="2" fontWeight="600">
                  {`STEP ${String(i + 1).padStart(2, '0')}`}
                </text>
                <text x={bx + 14} y={by + 45} fontSize="18" fontFamily="Inter, sans-serif" fontWeight="600" fill="rgba(255,255,255,0.95)">
                  {c.name}
                </text>
              </g>
            );
          })}
        </g>

        {/* Climber (feet at local 0,0; moved along the trail by MotionPath) */}
        <g ref={climberRef}>
          <g ref={climberScaleRef}>
            <g ref={climberFlipRef}>
              <ellipse cx="0" cy="0" rx="9" ry="2.2" fill="rgba(0,0,0,0.35)" />
              <g ref={legBackRef}>
                <line x1="0" y1="-17" x2="-1" y2="0" stroke="#272c38" strokeWidth="4.2" strokeLinecap="round" />
              </g>
              <g ref={bodyRef}>
                <rect x="-11" y="-39" width="9" height="4" rx="2" fill="#8a6a4a" />
                <rect x="-10.5" y="-36" width="8" height="15" rx="2.5" fill="#3b2a20" />
                <rect x="-4.5" y="-35" width="10" height="19" rx="4" fill="#FF6A13" />
                <circle cx="1.5" cy="-41" r="5.4" fill="#f1c7a3" />
                <path d="M -4 -42 A 5.6 5.6 0 0 1 7 -42 Z" fill="#111" />
                <g ref={armRef}>
                  <line x1="1" y1="-31" x2="7" y2="-23" stroke="#d9530b" strokeWidth="3.4" strokeLinecap="round" />
                  <line x1="7" y1="-25" x2="12" y2="0" stroke="#d6dbe4" strokeWidth="1.6" strokeLinecap="round" />
                </g>
                {/* Flag-holding arm: lifts the flag at the summit; the flag is held in the hand */}
                <g ref={raiseArmRef} opacity="0">
                  <line x1="1" y1="-31" x2="5" y2="-66" stroke="#d9530b" strokeWidth="3.4" strokeLinecap="round" />
                  <circle cx="5" cy="-67.5" r="2" fill="#f1c7a3" />
                  <g ref={flagRef}>
                    <g ref={flagSwingRef}>
                      <line x1="5" y1="-67" x2="5" y2="-112" stroke="#f1f3f7" strokeWidth="1.6" strokeLinecap="round" />
                      <path d="M 5 -112 Q 50 -120 95 -108 L 95 -88 Q 50 -96 5 -92 Z" fill="#FF6A13" />
                      <text x="10" y="-99" fontSize="11" fontWeight="800" fill="#111" fontFamily="Poppins, sans-serif">
                        TOPq Academy
                      </text>
                    </g>
                  </g>
                </g>
              </g>
              <g ref={legFrontRef}>
                <line x1="0" y1="-17" x2="1.5" y2="0" stroke="#3a4152" strokeWidth="4.4" strokeLinecap="round" />
              </g>
            </g>
          </g>
        </g>

        {/* Cloud banks the climber passes (drawn in front, drift with scroll) */}
        <g ref={worldCloudsRef}>
          <g opacity="0.75">
            <ellipse cx="180" cy="1150" rx="230" ry="48" fill="url(#mb-puff)" />
            <ellipse cx="330" cy="1132" rx="150" ry="36" fill="url(#mb-puff)" />
          </g>
          <g opacity="0.65">
            <ellipse cx="980" cy="760" rx="250" ry="50" fill="url(#mb-puff)" />
            <ellipse cx="1100" cy="742" rx="150" ry="34" fill="url(#mb-puff)" />
          </g>
          <g opacity="0.55">
            <ellipse cx="290" cy="470" rx="210" ry="42" fill="url(#mb-puff)" />
            <ellipse cx="170" cy="484" rx="130" ry="30" fill="url(#mb-puff)" />
          </g>
        </g>

        {/* Valley fog at the base */}
        <g ref={baseFogRef} opacity="0.7">
          <ellipse cx="200" cy="1965" rx="360" ry="56" fill="url(#mb-puff)" />
          <ellipse cx="780" cy="1990" rx="420" ry="60" fill="url(#mb-puff)" />
          <ellipse cx="1180" cy="1955" rx="300" ry="50" fill="url(#mb-puff)" />
        </g>
      </svg>

      {/* Readability veil behind the hero text (fades once the climb begins).
          Landscape: from the left where the hero copy sits; portrait: from the top. */}
      <div
        ref={veilRef}
        className="absolute inset-0 landscape:bg-[linear-gradient(90deg,color-mix(in_srgb,var(--paper)_78%,transparent)_0%,color-mix(in_srgb,var(--paper)_55%,transparent)_38%,transparent_62%)] portrait:bg-[linear-gradient(180deg,color-mix(in_srgb,var(--paper)_80%,transparent)_0%,color-mix(in_srgb,var(--paper)_55%,transparent)_45%,transparent_70%)]"
        style={{ opacity: reduced ? 1 : undefined }}
      />
    </div>
  );
};

export default MountainBackground;
