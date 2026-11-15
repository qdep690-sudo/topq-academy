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

import React, { useEffect, useRef, useState } from 'react';
import { TECH_STACKS, TechLogo, type Tech } from '../data/techStacks';
import { prefersReducedMotion } from '../lib/anim';

interface Ring {
  items: Tech[];
  /** radii as a fraction of the stage size */
  rx: number;
  ry: number;
  /** radians per second */
  speed: number;
  tilt: number; // degrees
  phase: number;
}

/** Orbiting tech-logo chips around the headline. Off: the hero keeps only its particle field. */
const SHOW_TECH_LOGOS = false;

const CLOUD = TECH_STACKS.filter((t) => t.layer === 'cloud');
const FRAMEWORKS = TECH_STACKS.filter((t) => t.layer !== 'cloud');

const RINGS: Ring[] = [
  { items: CLOUD, rx: 0.3, ry: 0.2, speed: 0.16, tilt: -9, phase: 0.6 },
  { items: FRAMEWORKS, rx: 0.47, ry: 0.36, speed: -0.09, tilt: -9, phase: 0 },
];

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
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) raf = requestAnimationFrame(tick);
    });
    io.observe(canvas);

    // follow the nearest theme scope (the hero is always a dark stage)
    const isDark = () => canvas.closest('.dark') !== null;

    let last = performance.now();
    function tick(now: number) {
      if (!visible) return;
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
    raf = requestAnimationFrame(tick);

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
  const chipRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pathRefs = useRef<(SVGEllipseElement | null)[]>([]);
  const pointer = useRef({ x: 0, y: 0, active: false });
  const hovered = useRef<string | null>(null);
  const [reduced] = useState(() => prefersReducedMotion());

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const host = stage.parentElement ?? stage;

    const onMove = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      pointer.current = { x: e.clientX - r.left, y: e.clientY - r.top, active: true };
    };
    const onLeave = () => (pointer.current.active = false);
    host.addEventListener('pointermove', onMove);
    host.addEventListener('pointerleave', onLeave);

    // No logos: only the particles' pointer tracking is needed, no orbit loop.
    if (!SHOW_TECH_LOGOS) {
      return () => {
        host.removeEventListener('pointermove', onMove);
        host.removeEventListener('pointerleave', onLeave);
      };
    }

    const angles = RINGS.map((ring) => ring.phase);
    const speedScale = RINGS.map(() => 1);
    const lean = { x: 0, y: 0 };
    let raf = 0;
    let visible = true;
    let last = performance.now();

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(stage);

    function place(dt: number) {
      const W = stage!.clientWidth;
      const H = stage!.clientHeight;
      const S = Math.min(W, H * 1.9);
      const p = pointer.current;
      // lean toward the cursor (eased)
      const tx = p.active ? (p.x / W - 0.5) : 0;
      const ty = p.active ? (p.y / H - 0.5) : 0;
      lean.x += (tx - lean.x) * Math.min(1, dt * 0.004);
      lean.y += (ty - lean.y) * Math.min(1, dt * 0.004);

      // Copy blocks (relative to the stage): chips fade back while they pass behind text
      const sr = stage!.getBoundingClientRect();
      const copy = Array.from(host.querySelectorAll<HTMLElement>('[data-hero-copy]')).map((n) => {
        const r = n.getBoundingClientRect();
        return { l: r.left - sr.left - 28, r: r.right - sr.left + 28, t: r.top - sr.top - 20, b: r.bottom - sr.top + 20 };
      });
      const clearOfCopy = (x: number, y: number) => {
        let f = 1;
        for (const c of copy) {
          const dx = Math.max(c.l - x, 0, x - c.r);
          const dy = Math.max(c.t - y, 0, y - c.b);
          f = Math.min(f, Math.min(1, Math.hypot(dx, dy) / 70));
        }
        return f; // 0 = right behind copy .. 1 = clear
      };

      let k = 0;
      RINGS.forEach((ring, ri) => {
        const ringHovered = ring.items.some((t) => t.id === hovered.current);
        speedScale[ri] += ((ringHovered ? 0.08 : 1) - speedScale[ri]) * Math.min(1, dt * 0.006);
        angles[ri] += ring.speed * speedScale[ri] * (dt / 1000);
        const tilt = ((ring.tilt + lean.x * 10) * Math.PI) / 180;
        const rx = ring.rx * S;
        const ry = ring.ry * S * (1 + lean.y * 0.25);
        const cx = W / 2 + lean.x * 26 * (ri + 1);
        const cy = H * 0.46 + lean.y * 18 * (ri + 1);
        const path = pathRefs.current[ri];
        if (path) {
          path.setAttribute('cx', String(cx));
          path.setAttribute('cy', String(cy));
          path.setAttribute('rx', String(rx));
          path.setAttribute('ry', String(ry));
          path.setAttribute('transform', `rotate(${(tilt * 180) / Math.PI} ${cx} ${cy})`);
        }
        ring.items.forEach((_, i) => {
          const a = angles[ri] + (i / ring.items.length) * Math.PI * 2;
          const ex = Math.cos(a) * rx;
          const ey = Math.sin(a) * ry;
          const x = W / 2 + ex * Math.cos(tilt) - ey * Math.sin(tilt) + lean.x * 26 * (ri + 1);
          const y = H * 0.46 + ex * Math.sin(tilt) + ey * Math.cos(tilt) + lean.y * 18 * (ri + 1);
          const depth = (Math.sin(a) + 1) / 2; // 0 far .. 1 near
          const el = chipRefs.current[k++];
          if (!el) return;
          // calmer on smaller screens, where the stats sit in the orbit's path
          const damp = W < 640 ? 0.4 : W < 1280 ? 0.55 : 1;
          const scale = (0.62 + depth * 0.5) * (W < 640 ? 0.8 : 1);
          el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${scale})`;
          el.style.opacity = String((0.35 + depth * 0.65) * damp * (0.1 + 0.9 * clearOfCopy(x, y)));
          el.style.filter = depth < 0.35 ? `blur(${(0.35 - depth) * 5}px)` : 'none';
          el.style.zIndex = String(Math.round(depth * 10));
        });
      });
    }

    function frame(now: number) {
      if (!visible) return;
      const dt = Math.min(48, now - last);
      last = now;
      place(dt);
      if (!reduced) raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    const onResize = () => place(16);
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', onResize);
    };
  }, [reduced]);

  let k = 0;
  return (
    <div ref={stageRef} className="hero-orbit absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
      {!reduced && <Particles pointer={pointer} />}
      {SHOW_TECH_LOGOS && (
      <>
      {/* orbit paths, kept in sync with the chips */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none">
        {RINGS.map((_, ri) => (
          <ellipse
            key={ri}
            ref={(el) => {
              pathRefs.current[ri] = el;
            }}
            className={`orbit-path ${ri === 1 ? 'orbit-path--outer' : ''}`}
          />
        ))}
      </svg>
      {RINGS.map((ring) =>
        ring.items.map((t) => {
          const idx = k++;
          return (
            <div
              key={t.id}
              ref={(el) => {
                chipRefs.current[idx] = el;
              }}
              className={`orbit-chip ${t.layer === 'cloud' ? 'orbit-chip--cloud' : ''}`}
              onPointerEnter={() => (hovered.current = t.id)}
              onPointerLeave={() => (hovered.current = null)}
            >
              <TechLogo tech={t} size={t.layer === 'cloud' ? 26 : 24} />
              <span className="orbit-chip-label">{t.name}</span>
            </div>
          );
        })
      )}
      </>
      )}
    </div>
  );
};

export default HeroOrbit;
