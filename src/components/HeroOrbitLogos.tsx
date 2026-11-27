/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - HeroOrbit logo rings
 * Two tilted elliptical orbits of real tech logos around the headline. Depth is
 * faked from the orbit angle: cards on the far side shrink, blur and fade;
 * near-side cards grow. The whole system leans toward the cursor. Hovering a
 * logo slows its orbit and shows its name. Pauses when the hero is off-screen.
 * Loaded as its own chunk by HeroOrbit (only when the logos are switched on).
 */

import React, { useEffect, useRef } from 'react';
import { TECH_STACKS, TechLogo, type Tech } from '../data/techStacks';
import type { OrbitPointer } from './HeroOrbit';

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

const CLOUD = TECH_STACKS.filter((t) => t.layer === 'cloud');
const FRAMEWORKS = TECH_STACKS.filter((t) => t.layer !== 'cloud');

const RINGS: Ring[] = [
  { items: CLOUD, rx: 0.3, ry: 0.2, speed: 0.16, tilt: -9, phase: 0.6 },
  { items: FRAMEWORKS, rx: 0.47, ry: 0.36, speed: -0.09, tilt: -9, phase: 0 },
];

interface HeroOrbitLogosProps {
  stageRef: React.RefObject<HTMLDivElement | null>;
  pointer: React.MutableRefObject<OrbitPointer>;
  reduced: boolean;
}

const HeroOrbitLogos: React.FC<HeroOrbitLogosProps> = ({ stageRef, pointer, reduced }) => {
  const chipRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pathRefs = useRef<(SVGEllipseElement | null)[]>([]);
  const hovered = useRef<string | null>(null);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const host = stage.parentElement ?? stage;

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
      window.removeEventListener('resize', onResize);
    };
  }, [reduced, stageRef, pointer]);

  let k = 0;
  return (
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
  );
};

export default HeroOrbitLogos;
