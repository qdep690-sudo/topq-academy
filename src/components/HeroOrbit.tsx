/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - HeroOrbit Component
 * The hero's technology layer:
 *  - Two tilted elliptical orbits of real tech logos around the headline.
 *    Depth is faked from the orbit angle: cards on the far side shrink, blur
 *    and fade; near-side cards grow. The whole system leans toward the cursor.
 *    Hovering a logo slows its orbit and shows its name.
 *  - A light particle field on canvas that drifts, links nearby particles and
 *    is gently pushed away by the cursor.
 * Pauses when the hero is off-screen. Reduced motion: static layout, no canvas.
 */

import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../lib/anim';

/** Orbiting tech-logo chips around the headline. Off: the hero keeps only its particle field. */
const SHOW_TECH_LOGOS = false;

/** The logo rings (and their simple-icons path data) are a separate chunk, fetched only when shown. */
const HeroOrbitLogos = lazy(() => import('./HeroOrbitLogos'));

export interface OrbitPointer {
  x: number;
  y: number;
  active: boolean;
}

/* ---------------- particles ---------------- */

const Particles: React.FC<{ pointer: React.MutableRefObject<{ x: number; y: number; active: boolean }> }> = ({ pointer }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let visible = true;
    const isMobile = window.innerWidth < 768;
    const count = isMobile ? 22 : 64;
    const pts = Array.from({ length: count }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00012,
      vy: (Math.random() - 0.5) * 0.00012 - 0.00004,
      r: Math.random() * 1.6 + 0.6,
      warm: Math.random() < 0.35,
    }));

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    // One loop at a time: the observer's first callback used to start a second loop
    // next to the one started below, so the canvas was drawn twice every frame.
    const start = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
    });
    io.observe(canvas);

    // follow the nearest theme scope (the hero is always a dark stage)
    const isDark = () => canvas.closest('.dark') !== null;

    let last = performance.now();
    // phones: 30 fps is plenty for a slow drift, and halves the canvas work
    const minStep = isMobile ? 32 : 0;
    function tick(now: number) {
      if (!visible) {
        raf = 0;
        return;
      }
      if (now - last < minStep) {
        raf = requestAnimationFrame(tick);
        return;
      }
      const dt = Math.min(48, now - last);
      last = now;
      ctx!.clearRect(0, 0, w, h);
      const ink = isDark() ? '245,241,234' : '17,17,17';
      const p = pointer.current;

      for (const a of pts) {
        a.x += a.vx * dt;
        a.y += a.vy * dt;
        if (p.active) {
          const dx = a.x * w - p.x;
          const dy = a.y * h - p.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 120 * 120 && d2 > 1) {
            const f = (1 - Math.sqrt(d2) / 120) * 0.6;
            a.x += (dx / Math.sqrt(d2)) * f / w;
            a.y += (dy / Math.sqrt(d2)) * f / h;
          }
        }
        if (a.x < -0.02) a.x = 1.02;
        if (a.x > 1.02) a.x = -0.02;
        if (a.y < -0.02) a.y = 1.02;
        if (a.y > 1.02) a.y = -0.02;
      }

      // links
      ctx!.lineWidth = 0.6;
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dx = (pts[i].x - pts[j].x) * w;
          const dy = (pts[i].y - pts[j].y) * h;
          const d = Math.hypot(dx, dy);
          if (d < 110) {
            const warm = pts[i].warm || pts[j].warm;
            ctx!.strokeStyle = warm ? `rgba(255,106,19,${0.16 * (1 - d / 110)})` : `rgba(${ink},${0.08 * (1 - d / 110)})`;
            ctx!.beginPath();
            ctx!.moveTo(pts[i].x * w, pts[i].y * h);
            ctx!.lineTo(pts[j].x * w, pts[j].y * h);
            ctx!.stroke();
          }
        }
      }
      for (const a of pts) {
        ctx!.fillStyle = a.warm ? 'rgba(255,106,19,0.55)' : `rgba(${ink},0.22)`;
        ctx!.beginPath();
        ctx!.arc(a.x * w, a.y * h, a.r, 0, Math.PI * 2);
        ctx!.fill();
      }
      raf = requestAnimationFrame(tick);
    }
    start();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [pointer]);

  return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 w-full h-full pointer-events-none" />;
};

/* ---------------- orbit ---------------- */

export const HeroOrbit: React.FC = () => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const pointer = useRef<OrbitPointer>({ x: 0, y: 0, active: false });
  const [reduced] = useState(() => prefersReducedMotion());

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const host = stage.parentElement ?? stage;

    // Mouse only: on touch screens every finger move while scrolling is a pointermove,
    // and reading the rect there forced a synchronous layout on each one. The rect
    // is measured once per hover (and on resize) instead of per move.
    let rect: DOMRect | null = null;
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') rect = stage.getBoundingClientRect();
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      rect ??= stage.getBoundingClientRect();
      pointer.current = { x: e.clientX - rect.left, y: e.clientY - rect.top, active: true };
    };
    const onLeave = () => {
      pointer.current.active = false;
      rect = null;
    };
    // the hero can move under a resting cursor (scrolling): re-measure on the next move
    const forget = () => (rect = null);
    host.addEventListener('pointerenter', onEnter);
    host.addEventListener('pointermove', onMove);
    host.addEventListener('pointerleave', onLeave);
    window.addEventListener('scroll', forget, { passive: true });
    window.addEventListener('resize', forget);

    return () => {
      host.removeEventListener('pointerenter', onEnter);
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('scroll', forget);
      window.removeEventListener('resize', forget);
    };
  }, []);

  return (
    <div ref={stageRef} className="hero-orbit absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
      {!reduced && <Particles pointer={pointer} />}
      {SHOW_TECH_LOGOS && (
        <Suspense fallback={null}>
          <HeroOrbitLogos stageRef={stageRef} pointer={pointer} reduced={reduced} />
        </Suspense>
      )}
    </div>
  );
};

export default HeroOrbit;
