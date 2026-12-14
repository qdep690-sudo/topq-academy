/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TOPq Academy - AlumniWall Component (#alumni)
 * "Meet the Minds Building the Future": a simple, single row of compact
 * alumni cards (initials, name, company logo) drifting slowly; pauses on
 * hover, can be dragged / swiped, idles off screen. Reduced motion: a grid.
 *
 * Company logos: simple-icons marks where available; otherwise official
 * wordmarks from Wikimedia Commons in /public/assets/logos/companies
 * (with a light variant for dark mode where the original is dark text);
 * companies with no published logo get a lettered badge.
 */

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { siInfosys, type SimpleIcon } from 'simple-icons';
import { gsap, prefersReducedMotion, whenNear } from '../lib/anim';

type CompanyLogo =
  /** square mark (simple-icons), shown next to the company name */
  | { kind: 'icon'; icon: SimpleIcon }
  /** small square image mark, shown next to the company name */
  | { kind: 'mark'; src: string }
  /** full wordmark image that replaces the name; `darkSrc` for dark mode */
  | { kind: 'wordmark'; src: string; darkSrc?: string; /** logo has a white background: sit it on a white chip */ chip?: boolean; /** intrinsic size (reserves the logo's width before it loads) */ w: number; h: number };

interface Alumnus {
  name: string;
  company: string;
  /** Company logo; a lettered badge is shown when absent */
  logo?: CompanyLogo;
  /** Optional profile photo URL; initials are used when absent */
  photo?: string;
}

const LOGO_DIR = '/assets/logos/companies';
const INFOSYS: CompanyLogo = { kind: 'icon', icon: siInfosys };
const DELOITTE: CompanyLogo = { kind: 'wordmark', src: `${LOGO_DIR}/deloitte.svg`, darkSrc: `${LOGO_DIR}/deloitte-dark.svg`, w: 892, h: 171 };
const ECOLAB: CompanyLogo = { kind: 'wordmark', src: `${LOGO_DIR}/ecolab.svg`, w: 334, h: 64 };
const PHILIPS: CompanyLogo = { kind: 'wordmark', src: `${LOGO_DIR}/philips.svg`, w: 500, h: 92 };
const IBM: CompanyLogo = { kind: 'wordmark', src: `${LOGO_DIR}/ibm.svg`, w: 1075, h: 401 };
const LINQWAY: CompanyLogo = { kind: 'mark', src: `${LOGO_DIR}/linqway.png` };
const SCHNEIDER: CompanyLogo = { kind: 'wordmark', src: `${LOGO_DIR}/schneider.svg`, w: 189, h: 57 };
const EDUFOTIA: CompanyLogo = { kind: 'mark', src: `${LOGO_DIR}/edufotia.png` };
const AWS: CompanyLogo = { kind: 'wordmark', src: `${LOGO_DIR}/aws.svg`, darkSrc: `${LOGO_DIR}/aws-dark.svg`, w: 304, h: 182 };
const LILLY: CompanyLogo = { kind: 'wordmark', src: `${LOGO_DIR}/lilly.svg`, w: 631, h: 344 };
const DATAMATRIX: CompanyLogo = { kind: 'wordmark', src: `${LOGO_DIR}/datamatrix.png`, chip: true, w: 200, h: 39 };

const ALUMNI: Alumnus[] = [
  { name: 'Nikhil', company: 'Deloitte', logo: DELOITTE },
  { name: 'Supritha', company: 'Infosys', logo: INFOSYS },
  { name: 'Tejaswi', company: 'Ecolab', logo: ECOLAB },
  { name: 'Rohith', company: 'Deloitte', logo: DELOITTE },
  { name: 'Nikitha', company: 'Philips', logo: PHILIPS },
  { name: 'Pooja', company: 'AWS', logo: AWS },
  { name: 'Sagarika', company: 'Schneider Electric', logo: SCHNEIDER },
  { name: 'Shashikanth', company: 'IBM', logo: IBM },
  { name: 'Spoorthi', company: 'Infosys', logo: INFOSYS },
  { name: 'Tarun R', company: 'Infosys', logo: INFOSYS },
  { name: 'Likitha P Shet', company: 'Deloitte', logo: DELOITTE },
  { name: 'Ujwal', company: 'DataMatrix', logo: DATAMATRIX },
  { name: 'Varun', company: 'Vtiger' },
  { name: 'Chiranthan', company: 'Agamin AI' },
  { name: 'Mahesh', company: 'Eli Lilly', logo: LILLY },
  { name: 'Suppreeth M', company: 'Edufotia', logo: EDUFOTIA },
  { name: 'Sanvi S', company: 'Linqway Techniks', logo: LINQWAY },
  { name: 'Sushmitha K', company: 'Linqway Techniks', logo: LINQWAY },
];

const initials = (name: string) => {
  const parts = name.split(' ').filter(Boolean);
  return (parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : parts[0].slice(0, 2)).toUpperCase();
};

const AVATAR_TONES = [
  'linear-gradient(140deg, #ff8a3d, #e3530a)',
  'linear-gradient(140deg, #2a2522, #4a3f38)',
  'linear-gradient(140deg, #f5b84a, #e07a12)',
];

const isDarkHex = (hex: string) => {
  const n = parseInt(hex, 16);
  return 0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255) < 70;
};

const Avatar: React.FC<{ person: Alumnus; index: number; size: number }> = ({ person, index, size }) =>
  person.photo ? (
    <img
      src={person.photo}
      alt=""
      className="aw-avatar object-cover"
      style={{ width: size, height: size }}
      loading="lazy"
      draggable={false}
    />
  ) : (
    <span
      aria-hidden="true"
      className="aw-avatar grid place-items-center font-display font-bold text-white"
      style={{ width: size, height: size, background: AVATAR_TONES[index % AVATAR_TONES.length], fontSize: size * 0.36 }}
    >
      {initials(person.name)}
    </span>
  );

const Company: React.FC<{ person: Alumnus }> = ({ person }) => {
  const { logo, company } = person;
  if (logo?.kind === 'wordmark') {
    return (
      <span className={`inline-flex items-center h-5 ${logo.chip ? 'aw-chip' : ''}`} title={company}>
        <img src={logo.src} alt={`${company} company logo`} width={logo.w} height={logo.h} className={`aw-wordmark ${logo.darkSrc ? 'dark:hidden' : ''}`} loading="lazy" decoding="async" draggable={false} />
        {logo.darkSrc && (
          <img src={logo.darkSrc} alt={`${company} company logo`} width={logo.w} height={logo.h} className="aw-wordmark hidden dark:block" loading="lazy" decoding="async" draggable={false} />
        )}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 h-5 text-xs font-bold text-ink">
      {logo?.kind === 'icon' ? (
        <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0 text-ink" aria-hidden="true">
          <path d={logo.icon.path} fill={isDarkHex(logo.icon.hex) ? 'currentColor' : `#${logo.icon.hex}`} />
        </svg>
      ) : logo?.kind === 'mark' ? (
        <img src={logo.src} alt="" aria-hidden="true" className="w-4 h-4 shrink-0 object-contain" width={16} height={16} loading="lazy" draggable={false} />
      ) : (
        <span aria-hidden="true" className="aw-badge">{company[0]}</span>
      )}
      {company}
    </span>
  );
};

/** Compact alumni card: initials, name and company. */
const AlumniCard: React.FC<{ person: Alumnus; index: number; hidden?: boolean }> = ({ person, index, hidden }) => (
  <article
    className="aw-card aw-card--simple"
    tabIndex={hidden ? -1 : 0}
    aria-hidden={hidden || undefined}
    aria-label={hidden ? undefined : `${person.name} at ${person.company}`}
  >
    <Avatar person={person} index={index} size={44} />
    <div className="min-w-0">
      <div className="text-[15px] font-bold leading-tight text-ink truncate">{person.name}</div>
      <div className="mt-1.5">
        <Company person={person} />
      </div>
    </div>
  </article>
);

/**
 * Drives one moving row: constant drift, seamless wrap at half the track
 * width, pause on hover, pointer drag / touch swipe, idle when off screen.
 */
function useMarquee(speed: number, direction: 1 | -1) {
  const rowRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const row = rowRef.current;
    const track = trackRef.current;
    if (!row || !track || prefersReducedMotion()) return;

    let x = 0;
    // measured by the ResizeObserver below (after layout), not here: a read at mount
    // forces a synchronous layout of the whole page while the homepage is rendering
    let half = 0;
    let hovering = false;
    let dragging = false;
    let visible = false;
    let resumeAt = 0;
    let startX = 0;
    let startPos = 0;
    let last = performance.now();
    let raf = 0;

    const wrap = () => {
      if (half <= 0) return;
      while (x <= -half) x += half;
      while (x > 0) x -= half;
    };
    const paint = () => {
      track.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
    };
    const tick = (now: number) => {
      if (!visible) {
        raf = 0; // idle off screen; restarted by the IntersectionObserver
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (visible && !hovering && !dragging && now > resumeAt) {
        x += direction * speed * dt; // -1 drifts left, 1 drifts right
        wrap();
        paint();
      }
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    });
    io.observe(row);
    const ro = new ResizeObserver(() => {
      const first = half === 0;
      half = track.scrollWidth / 2;
      // Rows moving left→right start offset so they don't begin at an edge.
      if (first && direction === 1) x = -half / 2;
      wrap();
      paint();
    });
    ro.observe(track);

    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') hovering = true;
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') hovering = false;
    };
    const onDown = (e: PointerEvent) => {
      dragging = true;
      startX = e.clientX;
      startPos = x;
      row.classList.add('is-dragging');
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 4 && !row.hasPointerCapture(e.pointerId)) row.setPointerCapture(e.pointerId);
      x = startPos + dx;
      wrap();
      paint();
    };
    const onUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      row.classList.remove('is-dragging');
      if (row.hasPointerCapture(e.pointerId)) row.releasePointerCapture(e.pointerId);
      if (e.pointerType !== 'mouse') resumeAt = performance.now() + 1500;
    };

    row.addEventListener('pointerenter', onEnter);
    row.addEventListener('pointerleave', onLeave);
    row.addEventListener('pointerdown', onDown);
    row.addEventListener('pointermove', onMove);
    row.addEventListener('pointerup', onUp);
    row.addEventListener('pointercancel', onUp);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      row.removeEventListener('pointerenter', onEnter);
      row.removeEventListener('pointerleave', onLeave);
      row.removeEventListener('pointerdown', onDown);
      row.removeEventListener('pointermove', onMove);
      row.removeEventListener('pointerup', onUp);
      row.removeEventListener('pointercancel', onUp);
    };
  }, [speed, direction]);

  return { rowRef, trackRef };
}

const MarqueeRow: React.FC<{
  label: string;
  speed: number;
  direction: 1 | -1;
  children: (hidden: boolean) => React.ReactNode;
}> = ({ label, speed, direction, children }) => {
  const { rowRef, trackRef } = useMarquee(speed, direction);
  return (
    <div ref={rowRef} className="aw-row" role="region" aria-label={label}>
      <div ref={trackRef} className="aw-track">
        <div className="aw-set" role="list">
          {children(false)}
        </div>
        <div className="aw-set" aria-hidden="true">
          {children(true)}
        </div>
      </div>
    </div>
  );
};

export const AlumniWall: React.FC = () => {
  const rootRef = useRef<HTMLElement | null>(null);
  const [reduced] = useState(() => prefersReducedMotion());

  // Staggered entrance: copy first, then each row slides in from its travel side.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || reduced) return;
    return whenNear(root, () => {
      gsap.fromTo(
        '.aw-intro',
        { autoAlpha: 0, y: 18 },
        { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1, scrollTrigger: { trigger: root, start: 'top 80%', once: true } }
      );
      gsap.fromTo(
        '.aw-row',
        { autoAlpha: 0, x: 60 },
        { autoAlpha: 1, x: 0, duration: 1, ease: 'power3.out', delay: 0.15, scrollTrigger: { trigger: '.aw-row', start: 'top 92%', once: true } }
      );
    });
  }, [reduced]);

  return (
    <section ref={rootRef} id="alumni" className="aw-section relative" aria-labelledby="aw-title">
      {/* Heading */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 text-center">
        <div className="aw-intro font-mono text-[10.5px] font-bold uppercase tracking-[0.24em] text-accent">
          TOPq Academy Alumni Network
        </div>
        <h2 id="aw-title" className="aw-intro mt-3 font-display text-3xl sm:text-4xl font-black leading-[1.05] tracking-[-0.035em] text-ink">
          Meet the Minds Building the <span className="text-aurora">Future.</span>
        </h2>
      </div>

      {/* One quiet row of alumni */}
      {reduced ? (
        <div className="max-w-5xl mx-auto px-5 sm:px-8 mt-8 flex flex-wrap justify-center gap-4" role="list">
          {ALUMNI.map((p, i) => (
            <div role="listitem" key={p.name}>
              <AlumniCard person={p} index={i} />
            </div>
          ))}
        </div>
      ) : (
        <div className="aw-wall mt-6 sm:mt-8">
          <MarqueeRow label="TOPq Academy alumni" speed={100} direction={-1}>
            {(hidden) =>
              ALUMNI.map((p, i) => (
                <div role={hidden ? undefined : 'listitem'} key={p.name}>
                  <AlumniCard person={p} index={i} hidden={hidden} />
                </div>
              ))
            }
          </MarqueeRow>
        </div>
      )}

    </section>
  );
};

export default AlumniWall;
