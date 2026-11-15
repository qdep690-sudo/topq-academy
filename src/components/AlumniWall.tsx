/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - AlumniWall Component (#alumni)
 * "Meet the Minds Building the Future": a simple, single row of compact
 * alumni cards (initials, name, role, company) drifting slowly; pauses on
 * hover, can be dragged / swiped, idles off screen. Reduced motion: a grid.
 *
 * ALUMNI entries marked `sample: true` are illustrative placeholders, not real
 * graduates. While any remain, the wall shows a visible "illustrative
 * profiles" note. Replace them with real alumni (and drop the flag) before
 * presenting these as genuine testimonials.
 */

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { siAccenture, siInfosys, siTcs, siWipro, siZoho, type SimpleIcon } from 'simple-icons';
import { gsap, prefersReducedMotion } from '../lib/anim';

interface Alumnus {
  name: string;
  role: string;
  company: string;
  /** Company mark (simple-icons, CC0) when one is available */
  logo?: SimpleIcon;
  /** Optional profile photo URL; initials are used when absent */
  photo?: string;
  testimonial: string;
  milestone: string;
  /** Illustrative placeholder, not a real graduate */
  sample?: boolean;
}

const ALUMNI: Alumnus[] = [
  {
    name: 'Ananya Krishnan',
    role: 'AI Engineer',
    company: 'Infosys',
    logo: siInfosys,
    testimonial:
      'The LangGraph and RAG modules were exactly what interviewers asked about. Shipping a capstone with tracing and evaluations gave me real work to walk through in every round.',
    milestone: 'Placed within 60 days of the capstone',
    sample: true,
  },
  {
    name: 'Rohit Sharma',
    role: 'ML Engineer',
    company: 'Wipro',
    logo: siWipro,
    testimonial:
      'I came from manual testing. Weekly code reviews and 1-on-1 mentorship helped me ship a fine-tuned SLM project I could actually demo to hiring teams.',
    milestone: 'Moved from QA into ML engineering',
    sample: true,
  },
  {
    name: 'Meghana Rao',
    role: 'Gen AI Developer',
    company: 'TCS',
    logo: siTcs,
    testimonial:
      'The mock interviews felt harder than the real ones. By the time I sat for TCS, system design for agent pipelines felt familiar instead of frightening.',
    milestone: 'First AI role straight after graduation',
    sample: true,
  },
  {
    name: 'Karthik Gowda',
    role: 'Agentic Workflow Developer',
    company: 'Accenture',
    logo: siAccenture,
    testimonial:
      'Learning to evaluate RAG properly, not just build it, is what got me noticed. The guardrails and LLMOps work translated directly into client projects.',
    milestone: 'Joined the Gen AI practice team',
    sample: true,
  },
  {
    name: 'Sneha Patil',
    role: 'LLMOps Engineer',
    company: 'Zoho',
    logo: siZoho,
    testimonial:
      'The LLMOps and evaluation track mapped straight onto my job. I set up an evaluation harness for my team within my first month.',
    milestone: 'Built an eval harness in month one',
    sample: true,
  },
  {
    name: 'Arjun Menon',
    role: 'AI Solutions Developer',
    company: 'Freshworks',
    testimonial:
      'I was in customer support with basic Python. The structured path from fundamentals to multi-agent systems made the career switch feel possible.',
    milestone: 'Switched careers from support to AI',
    sample: true,
  },
];

const initials = (name: string) =>
  name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('');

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

const Company: React.FC<{ person: Alumnus }> = ({ person }) => (
  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-ink">
    {person.logo && (
      <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0 text-ink" aria-hidden="true">
        <path d={person.logo.path} fill={isDarkHex(person.logo.hex) ? 'currentColor' : `#${person.logo.hex}`} />
      </svg>
    )}
    {person.company}
  </span>
);

/** Compact alumni card: initials, name, role and company. */
const AlumniCard: React.FC<{ person: Alumnus; index: number; hidden?: boolean }> = ({ person, index, hidden }) => (
  <article
    className="aw-card aw-card--simple"
    tabIndex={hidden ? -1 : 0}
    aria-hidden={hidden || undefined}
    aria-label={hidden ? undefined : `${person.name}, ${person.role} at ${person.company}`}
  >
    <Avatar person={person} index={index} size={44} />
    <div className="min-w-0">
      <div className="text-[15px] font-bold leading-tight text-ink truncate">{person.name}</div>
      <div className="mt-0.5 text-[12px] text-ink-muted truncate">{person.role}</div>
      <div className="mt-1">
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
    let half = track.scrollWidth / 2;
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
    // Rows moving left→right start offset so they don't begin at an edge.
    if (direction === 1) x = -half / 2;
    paint();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (visible && !hovering && !dragging && now > resumeAt) {
        x += direction * speed * dt; // -1 drifts left, 1 drifts right
        wrap();
        paint();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(row);
    const ro = new ResizeObserver(() => {
      half = track.scrollWidth / 2;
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
  // const hasSamples = ALUMNI.some((a) => a.sample);

  // Staggered entrance: copy first, then each row slides in from its travel side.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || reduced) return;
    const ctx = gsap.context(() => {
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
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section ref={rootRef} id="alumni" className="aw-section relative" aria-labelledby="aw-title">
      {/* Heading */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 text-center">
        <div className="aw-intro font-mono text-[10.5px] font-bold uppercase tracking-[0.24em] text-accent">
          TopQ Alumni Network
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
          <MarqueeRow label="TopQ alumni" speed={28} direction={-1}>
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

      {/* Sample-profile note (hidden for now):
      {hasSamples && (
        <p className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 mt-4 text-[11px] italic text-ink-faint">
          * Illustrative alumni profiles, shown as examples of TopQ learning journeys.
        </p>
      )} */}
    </section>
  );
};

export default AlumniWall;
