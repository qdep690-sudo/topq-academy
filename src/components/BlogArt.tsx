/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - blog artwork
 * Each guide gets its own cover: a small "regression plot" (scatter points,
 * a fitted curve, its confidence band and the residuals), generated from the
 * post's slug, so every post looks different but the blog reads as one set.
 * The curve's shape follows the topic cluster:
 *   genai → logistic (S-curve) · ml → polynomial · careers → three groups,
 *   one line each · data / projects → linear.
 * Purely decorative (aria-hidden); colours come from the theme tokens.
 */

import React, { useMemo } from 'react';
import type { BlogCluster } from '../data/blog';

/* ---------- seeded randomness (same slug → same picture) ---------- */
const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};
const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
/** Roughly normal noise (sum of uniforms). */
const gauss = (r: () => number) => (r() + r() + r() - 1.5) / 1.5;

/* plot area inside the 400 × 200 viewBox */
const W = 400;
const H = 200;
const L = 34;
const R = 382;
const T = 22;
const B = 172;
const px = (x: number) => L + x * (R - L);
const py = (y: number) => B - y * (B - T);

type Fn = (x: number) => number;
interface Series {
  fn: Fn;
  pts: [number, number][];
  tone: 'a' | 'b' | 'c';
}

const curvePath = (fn: Fn, x0 = 0, x1 = 1, steps = 48) => {
  let d = '';
  for (let i = 0; i <= steps; i++) {
    const x = x0 + ((x1 - x0) * i) / steps;
    d += `${i ? 'L' : 'M'}${px(x).toFixed(1)} ${py(fn(x)).toFixed(1)}`;
  }
  return d;
};

/** Band around the fit, wider towards the ends (like a real confidence interval). */
const bandPath = (fn: Fn, spread: number, x0 = 0, x1 = 1, steps = 32) => {
  const w = (x: number) => spread * (0.55 + 1.6 * ((x - (x0 + x1) / 2) / (x1 - x0)) ** 2);
  const up: string[] = [];
  const down: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = x0 + ((x1 - x0) * i) / steps;
    up.push(`${px(x).toFixed(1)} ${py(fn(x) + w(x)).toFixed(1)}`);
    down.unshift(`${px(x).toFixed(1)} ${py(fn(x) - w(x)).toFixed(1)}`);
  }
  return `M${up.join('L')}L${down.join('L')}Z`;
};

function buildSeries(slug: string, cluster: BlogCluster): { series: Series[]; label: string } {
  const r = rng(hash(slug));
  const n = 22 + Math.floor(r() * 8);
  const noise = 0.05 + r() * 0.035;

  const sample = (fn: Fn, count: number, x0 = 0.03, x1 = 0.97, tone: Series['tone'] = 'a'): Series => {
    const pts: [number, number][] = [];
    for (let i = 0; i < count; i++) {
      const x = x0 + (x1 - x0) * ((i + 0.2 + r() * 0.6) / count);
      pts.push([x, Math.min(0.98, Math.max(0.02, fn(x) + gauss(r) * noise))]);
    }
    return { fn, pts, tone };
  };

  if (cluster === 'genai') {
    const k = 9 + r() * 5;
    const mid = 0.42 + r() * 0.16;
    const fn: Fn = (x) => 0.1 + 0.78 / (1 + Math.exp(-k * (x - mid)));
    return { series: [sample(fn, n)], label: `σ(${k.toFixed(1)}·(x − ${mid.toFixed(2)}))` };
  }
  if (cluster === 'ml') {
    // a curve that dips, then climbs (stays inside the plot for every seed)
    const c = 0.3 + r() * 0.2;
    const span = Math.max(c, 1 - c) ** 2;
    const fn: Fn = (x) => 0.2 + 0.68 * ((x - c) ** 2 / span) * (0.55 + 0.45 * x);
    return { series: [sample(fn, n)], label: `ŷ = β₀ + β₁x + β₂x²` };
  }
  if (cluster === 'careers') {
    const lines = (['a', 'b', 'c'] as const).map((tone, i) => {
      const base = 0.14 + i * 0.22 + r() * 0.05;
      const slope = 0.18 + r() * 0.22;
      const fn: Fn = (x) => base + slope * x;
      return sample(fn, 9, 0.04, 0.96, tone);
    });
    return { series: lines, label: 'ŷ = β₀ + β₁x + γ·role' };
  }
  // linear (data / projects): fit the sampled points with least squares
  const slope = 0.45 + r() * 0.3;
  const icpt = 0.12 + r() * 0.12;
  const s = sample((x) => icpt + slope * x, n);
  const mx = s.pts.reduce((t, p) => t + p[0], 0) / s.pts.length;
  const my = s.pts.reduce((t, p) => t + p[1], 0) / s.pts.length;
  const sxy = s.pts.reduce((t, p) => t + (p[0] - mx) * (p[1] - my), 0);
  const sxx = s.pts.reduce((t, p) => t + (p[0] - mx) ** 2, 0);
  const b1 = sxy / sxx;
  const b0 = my - b1 * mx;
  const fn: Fn = (x) => b0 + b1 * x;
  const ssr = s.pts.reduce((t, p) => t + (p[1] - fn(p[0])) ** 2, 0);
  const sst = s.pts.reduce((t, p) => t + (p[1] - my) ** 2, 0);
  return {
    series: [{ ...s, fn }],
    label: `ŷ = ${b1.toFixed(2)}x + ${b0.toFixed(2)} · R² = ${(1 - ssr / sst).toFixed(2)}`,
  };
}

interface BlogArtProps {
  slug: string;
  cluster: BlogCluster;
  /** Cover (post page / featured card) shows the equation and axis ticks. */
  variant?: 'cover' | 'thumb';
  className?: string;
}

export const BlogArt: React.FC<BlogArtProps> = ({ slug, cluster, variant = 'thumb', className = '' }) => {
  const { series, label } = useMemo(() => buildSeries(slug, cluster), [slug, cluster]);
  const cover = variant === 'cover';
  const id = `ba-${hash(slug).toString(36)}-${variant}`;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      className={`blog-art ${cover ? 'blog-art--cover' : ''} ${className}`}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id={`${id}-glow`} cx="78%" cy="18%" r="85%">
          <stop offset="0%" className="ba-glow-0" />
          <stop offset="100%" className="ba-glow-1" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-glow)`} />

      {/* grid */}
      <g className="ba-grid">
        {[0.25, 0.5, 0.75].map((g) => (
          <line key={`h${g}`} x1={L} x2={R} y1={py(g)} y2={py(g)} />
        ))}
        {[0.2, 0.4, 0.6, 0.8].map((g) => (
          <line key={`v${g}`} y1={T} y2={B} x1={px(g)} x2={px(g)} />
        ))}
      </g>
      {/* axes */}
      <path className="ba-axis" d={`M${L} ${T - 6}V${B}H${R + 6}`} />
      {cover &&
        [0.2, 0.4, 0.6, 0.8].map((g) => <line key={g} className="ba-axis" x1={px(g)} x2={px(g)} y1={B} y2={B + 4} />)}

      {series.map((s, i) => (
        <g key={i} className={`ba-series ba-tone-${s.tone}`}>
          <path className="ba-band" d={bandPath(s.fn, series.length > 1 ? 0.045 : 0.07)} />
          {s.pts.map(([x, y], j) => (
            <line key={`r${j}`} className="ba-resid" x1={px(x)} x2={px(x)} y1={py(y)} y2={py(s.fn(x))} />
          ))}
          <path className="ba-fit" d={curvePath(s.fn)} pathLength={1} style={{ animationDelay: `${0.15 + i * 0.18}s` }} />
          {s.pts.map(([x, y], j) => (
            <circle
              key={`p${j}`}
              className="ba-pt"
              cx={px(x)}
              cy={py(y)}
              r={cover ? 3.2 : 3.6}
              style={{ animationDelay: `${(j / s.pts.length) * 0.5}s` }}
            />
          ))}
        </g>
      ))}

      {cover && (
        <text className="ba-label" x={R} y={T - 6} textAnchor="end">
          {label}
        </text>
      )}
    </svg>
  );
};

/**
 * Section divider: a tiny fitted line through a handful of points,
 * the blog's take on the classic "· · ·" separator.
 */
export const RegressionRule: React.FC = () => (
  <div className="blog-rule" role="separator" aria-hidden="true">
    <svg viewBox="0 0 120 24" width="120" height="24">
      <line className="br-line" x1="6" y1="19" x2="114" y2="5" />
      {[
        [14, 20],
        [27, 14],
        [40, 17],
        [53, 11],
        [66, 13],
        [79, 8],
        [92, 10],
        [105, 4],
      ].map(([x, y]) => (
        <circle key={x} className="br-pt" cx={x} cy={y} r="2" />
      ))}
    </svg>
  </div>
);

export default BlogArt;
