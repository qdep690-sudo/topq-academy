/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TOPq Academy - TopQAdvantage Component (#placement)
 * "The TOPq Academy Advantage": headline outcome statistics and the four career
 * advantages, as a standalone section on a warm off-white surface.
 * - Statistics count up when visible (and back down when scrolled past upwards)
 * - Icons, feature headings and the orange accent animate in on scroll
 * - Reduced motion: everything is shown in its final state
 * Keeps the #placement anchor used by the side dock and footer links.
 */

import React, { useLayoutEffect, useRef } from 'react';
import { UserCheck, GitBranch, Video, Send, ArrowRight } from 'lucide-react';
import { Reveal, gsap, prefersReducedMotion, whenNear } from '../lib/anim';
import { ADVANTAGE_LINKS, HIRING_PARTNER_COUNT } from '../data/placement';
import { Link, useRouter } from '../lib/router';

const STATS = [
  { value: '1:1', label: 'Personal AI Mentorship', desc: 'Customized learning pace with dedicated technical staff' },
  { value: '₹6–30L', label: 'Projected Salary Band', desc: 'Entry to mid-level Gen AI engineer packages in India', note: true },
  // Partner count shown only once verified (src/data/placement.ts)
  HIRING_PARTNER_COUNT
    ? { value: `${HIRING_PARTNER_COUNT}+`, label: 'Top Tech Companies', desc: 'Active recruitment tie-ups and referral partnerships' }
    : { value: 'Direct', label: 'Hiring Partner Referrals', desc: 'Active recruitment tie-ups and referral partnerships' },
];

const ADVANTAGES = [
  {
    kicker: 'Career Mentorship',
    title: '1-on-1 AI Mentorship',
    desc: 'Personalized career roadmaps, weekly code reviews and direct 1-on-1 mentorship with senior AI engineers.',
    icon: UserCheck,
  },
  {
    kicker: 'Portfolio Development',
    title: 'GitHub AI Portfolio',
    desc: 'Build production-ready open-source Gen AI repositories with live cloud endpoints, traces and documentation.',
    icon: GitBranch,
  },
  {
    kicker: 'Interview Preparation',
    title: 'Mock AI Interviews',
    desc: 'Technical mock coding sessions, prompt optimization cases and LangGraph system design whiteboarding.',
    icon: Video,
  },
  {
    kicker: 'Industry Connections',
    title: 'Direct Referrals',
    desc: 'Access our network of hiring partner companies actively recruiting prompt engineers, R&D developers and agentic developers.',
    icon: Send,
  },
];

/** Renders a value like "₹6–30L" with every number in it wrapped so it can count up. */
const StatValue: React.FC<{ value: string }> = ({ value }) => (
  <>
    {value.split(/(\d+)/).map((part, i) =>
      /^\d+$/.test(part) ? (
        <span key={i} data-count={part}>
          {part}
        </span>
      ) : (
        <span key={i} className="text-[var(--brand)]">
          {part}
        </span>
      )
    )}
  </>
);

export const TopQAdvantage: React.FC = () => {
  const rootRef = useRef<HTMLElement | null>(null);
  const { currentPath } = useRouter();

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;
    const both = { toggleActions: 'play none none reverse' } as const;

    const cancel = whenNear(root, () => {
      // Orange accent slides in under the heading
      gsap.fromTo(
        '.adv-accent',
        { scaleX: 0 },
        { scaleX: 1, duration: 1, ease: 'power3.inOut', scrollTrigger: { trigger: '.adv-accent', start: 'top 88%', ...both } }
      );

      // Statistics: every number counts up from zero
      root.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
        const to = Number(el.dataset.count);
        const counter = { v: 0 };
        el.textContent = '0';
        gsap.to(counter, {
          v: to,
          duration: 1.4,
          ease: 'power2.out',
          onUpdate: () => {
            el.textContent = String(Math.round(counter.v));
          },
          scrollTrigger: { trigger: el, start: 'top 90%', ...both },
        });
      });

      // Advantages: icons settle in, then headings rise with a stagger
      gsap.fromTo(
        '.adv-icon',
        { autoAlpha: 0, scale: 0.6, rotation: -12 },
        {
          autoAlpha: 1,
          scale: 1,
          rotation: 0,
          duration: 0.7,
          ease: 'back.out(1.8)',
          stagger: 0.12,
          scrollTrigger: { trigger: '.adv-grid', start: 'top 85%', ...both },
        }
      );
      gsap.fromTo(
        '.adv-head',
        { autoAlpha: 0, y: 14 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.6,
          ease: 'power3.out',
          stagger: 0.12,
          delay: 0.15,
          scrollTrigger: { trigger: '.adv-grid', start: 'top 85%', ...both },
        }
      );
    });

    return () => {
      cancel();
      root.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
        el.textContent = el.dataset.count ?? '';
      });
    };
  }, []);

  return (
    <section ref={rootRef} id="placement" className="relative bg-[var(--paper)] text-ink" aria-labelledby="adv-title">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-14 sm:py-20">
        {/* Heading */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-end">
          <Reveal className="lg:col-span-7">
            <div className="font-mono text-[10.5px] font-bold uppercase tracking-[0.22em] text-accent">
              Placement Support &amp; Career Outcomes
            </div>
            <h2 id="adv-title" className="mt-3 font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-black leading-[1] tracking-[-0.04em]">
              The TOPq Academy <span className="text-aurora">Advantage</span>
            </h2>
            <span aria-hidden="true" className="adv-accent mt-4 block h-[3px] w-20 rounded-full bg-[var(--brand)] origin-left" />
          </Reveal>
          <Reveal delay={0.15} className="lg:col-span-5">
            <p className="text-sm sm:text-base text-ink-muted font-medium leading-relaxed lg:text-right">
              More than learning. A complete pathway towards becoming an industry-ready AI engineer.
            </p>
          </Reveal>
        </div>

        {/* Highlight statistics */}
        <Reveal
          stagger={0.1}
          y={16}
          className="mt-10 sm:mt-12 grid grid-cols-1 md:grid-cols-3 border-y border-[var(--line-strong)] divide-y md:divide-y-0 md:divide-x divide-[var(--line-strong)]"
        >
          {STATS.map((s, i) => (
            <div key={s.label} className={`py-7 sm:py-8 ${i === 0 ? 'md:pr-8' : 'md:px-8'}`}>
              <div
                className="font-display text-5xl sm:text-6xl font-black leading-none tracking-[-0.04em] tabular-nums whitespace-nowrap"
                aria-label={s.value}
              >
                <StatValue value={s.value} />
              </div>
              <div className="mt-3 text-sm font-bold text-ink">
                {s.label}
                {s.note && <span className="text-accent">*</span>}
              </div>
              <p className="mt-1 text-xs text-ink-muted font-medium leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </Reveal>

        {/* Four advantages */}
        <div className="adv-grid mt-12 sm:mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 lg:divide-x divide-[var(--line)]">
          {ADVANTAGES.map((a, i) => {
            const Icon = a.icon;
            return (
              <div
                key={a.title}
                className={`py-6 lg:py-2 border-t border-[var(--line)] lg:border-t-0 ${i < 2 ? 'sm:border-t-0' : ''} ${
                  i % 2 === 0 ? 'sm:pr-6' : 'sm:pl-6'
                } ${i === 0 ? 'lg:pl-0 lg:pr-7' : 'lg:px-7'}`}
              >
                <div className="flex items-center justify-between">
                  <span className="adv-icon grid place-items-center w-10 h-10 rounded-xl border border-[var(--line-strong)] text-accent bg-[var(--surface)]">
                    <Icon className="w-[18px] h-[18px]" strokeWidth={1.8} />
                  </span>
                  <span className="font-mono text-[11px] font-bold text-ink-faint">0{i + 1}</span>
                </div>
                <div className="adv-head mt-5">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-accent">{a.kicker}</div>
                  <h3 className="mt-1.5 font-display text-lg font-bold text-ink">{a.title}</h3>
                </div>
                <p className="mt-2 text-[13px] text-ink-muted leading-relaxed">{a.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Where to go next: the pages behind this section (crawlable links; mirrored in scripts/seo-pages.ts) */}
        <p className="mt-10 sm:mt-12 pt-5 border-t border-[var(--line)] flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
          {ADVANTAGE_LINKS.filter((l) => l.href !== currentPath).map((l) => (
            <Link key={l.href} href={l.href} className="inline-flex items-center gap-1.5 text-accent hover:underline">
              {l.label} <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          ))}
        </p>

        {/* Footnote */}
        <p className="mt-4 text-[11px] text-ink-faint italic max-w-3xl empty:hidden">
          {/* * Projected salary bands (₹6–30L) and referral pipeline figures based on 2024–2025 entry-to-mid career
          Generative AI and LLMOps compensation benchmarks in India. */}
        </p>
      </div>
    </section>
  );
};

export default TopQAdvantage;
