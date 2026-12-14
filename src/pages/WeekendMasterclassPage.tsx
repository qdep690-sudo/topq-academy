/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TOPq Academy - Weekend AI Masterclass (/weekend-masterclass)
 * Minimal, high-impact landing page communicating:
 *   1. AI is no longer optional.
 *   2. Who should attend and who should not attend.
 *   3. Modal registration experience.
 */

import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, Compass, Cpu, FolderGit2, Briefcase, X } from 'lucide-react';
import { Band } from '../components/Band';
import { MasterclassRegistrationModal } from '../components/MasterclassRegistrationForm';
import { Link } from '../lib/router';
import { scrollToElement } from '../lib/smoothScroll';
import { trackEvent } from '../lib/analytics';
import {
  CAREER_GUIDANCE_SECTION,
  FOR_YOU_ITEMS,
  MASTERCLASS_META,
  MASTERCLASS_PATH,
  NOT_FOR_YOU_ITEMS,
} from '../data/masterclass';

const SUPPORT_ICONS = [Compass, Cpu, FolderGit2, Briefcase];

export const WeekendMasterclassPage: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Support deep-linked ad sitelinks such as ?action=register or ?section=career-support
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const hash = window.location.hash.replace(/^#/, '');

    if (params.get('action') === 'register' || hash === 'register') {
      setIsModalOpen(true);
      return;
    }

    const sectionId = params.get('section');
    if (sectionId) {
      requestAnimationFrame(() => {
        const target = document.getElementById(sectionId);
        if (target) scrollToElement(target);
      });
    }
  }, []);

  const openModal = (source: 'hero' | 'final_cta') => {
    trackEvent('masterclass_cta_click', { cta: source, link_location: MASTERCLASS_PATH });
    setIsModalOpen(true);
  };

  return (
    <div className="pb-12">
      {/* =================================================================== */}
      {/* 1. HERO SECTION                                                     */}
      {/* =================================================================== */}
      <section aria-labelledby="mc-hero-title" className="relative overflow-hidden">
        {/* Subtle AI-inspired geometric grid & ambient radial accent */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 opacity-[0.045] dark:opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)',
            backgroundSize: '56px 56px',
            maskImage: 'radial-gradient(ellipse 75% 70% at 50% 35%, black 20%, transparent 80%)',
            WebkitMaskImage: 'radial-gradient(ellipse 75% 70% at 50% 35%, black 20%, transparent 80%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[36rem] h-[24rem] rounded-full opacity-15 blur-3xl -z-10"
          style={{ background: 'radial-gradient(circle, var(--brand) 0%, transparent 70%)' }}
        />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 sm:pt-24 sm:pb-28 text-center">
          <div className="inline-flex items-center px-3.5 py-1.5 rounded-full surface-raised font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-accent">
            {MASTERCLASS_META.heroLabel}
          </div>

          <h1
            id="mc-hero-title"
            className="font-display mt-7 text-4xl sm:text-6xl lg:text-[4.25rem] font-black tracking-tight leading-[1.04] text-ink"
          >
            <span className="block">{MASTERCLASS_META.heroHeadlineLine1}</span>
            <span className="block mt-1.5 text-aurora">{MASTERCLASS_META.heroHeadlineLine2}</span>
          </h1>

          <p className="mt-7 font-mono text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] text-ink">
            {MASTERCLASS_META.heroSubline}
          </p>

          <p className="mt-3 text-base sm:text-lg text-ink-muted font-medium max-w-2xl mx-auto leading-relaxed">
            {MASTERCLASS_META.heroDescription}
          </p>

          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={() => openModal('hero')}
              className="btn btn-accent btn-lg"
            >
              <span>{MASTERCLASS_META.ctaLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 2. WHO IS THIS MASTERCLASS FOR?                                     */}
      {/* =================================================================== */}
      <Band id="qualification">
        <section aria-labelledby="mc-qual-title" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-left">
          <h2
            id="mc-qual-title"
            className="font-display text-3xl sm:text-5xl font-bold text-ink tracking-tight text-center leading-[1.08]"
          >
            {MASTERCLASS_META.qualificationHeading}
          </h2>

          <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 rounded-[1.75rem] border hairline-strong bg-[var(--surface)] divide-y lg:divide-y-0 lg:divide-x divide-[var(--line-strong)]">
            {/* Left: This Masterclass Is For You If */}
            <div className="p-7 sm:p-10">
              <h3 className="font-display text-xl sm:text-2xl font-bold text-ink">
                This Masterclass Is For You If:
              </h3>
              <ul className="mt-6 space-y-4">
                {FOR_YOU_ITEMS.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm sm:text-base text-ink-muted leading-relaxed">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 grid place-items-center w-5 h-5 rounded-full bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 shrink-0"
                    >
                      <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right: This Masterclass Is Not For You If */}
            <div className="p-7 sm:p-10">
              <h3 className="font-display text-xl sm:text-2xl font-bold text-ink">
                This Masterclass Is Not For You If:
              </h3>
              <ul className="mt-6 space-y-4">
                {NOT_FOR_YOU_ITEMS.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm sm:text-base text-ink-muted leading-relaxed">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 grid place-items-center w-5 h-5 rounded-full bg-rose-500/12 text-rose-600 dark:text-rose-400 shrink-0"
                    >
                      <X className="w-3.5 h-3.5" strokeWidth={2.5} />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="mt-10 font-display text-xl sm:text-2xl font-bold text-ink text-center tracking-tight">
            {MASTERCLASS_META.qualificationClosing}
          </p>
        </section>
      </Band>

      <div aria-hidden="true" className="h-[8svh] sm:h-[11svh]" />

      {/* =================================================================== */}
      {/* 3. CAREER GUIDANCE & PLACEMENT ASSISTANCE                           */}
      {/* =================================================================== */}
      <Band id="career-support">
        <section aria-labelledby="mc-career-title" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 text-left">
          <div className="max-w-3xl">
            <div className="eyebrow">{CAREER_GUIDANCE_SECTION.eyebrow}</div>
            <h2
              id="mc-career-title"
              className="mt-3 font-display text-3xl sm:text-4xl font-bold text-ink tracking-tight leading-[1.08]"
            >
              {CAREER_GUIDANCE_SECTION.heading}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-ink-muted font-medium leading-relaxed">
              {CAREER_GUIDANCE_SECTION.intro}
            </p>
          </div>

          <div className="mt-9 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            {CAREER_GUIDANCE_SECTION.highlights.map((item, idx) => {
              const Icon = SUPPORT_ICONS[idx % SUPPORT_ICONS.length];
              return (
                <div key={item.title} className="surface-card rounded-2xl p-6 flex items-start gap-4">
                  <span className="grid place-items-center w-10 h-10 rounded-xl bg-[var(--accent-soft)] text-accent shrink-0 mt-0.5">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-bold text-ink">{item.title}</h3>
                    <p className="mt-1.5 text-sm text-ink-muted leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 pt-6 border-t hairline flex flex-wrap items-center gap-4 text-sm font-semibold">
            {CAREER_GUIDANCE_SECTION.links.map((l) => (
              <Link key={l.href} href={l.href} className="inline-flex items-center gap-1.5 text-accent hover:underline">
                <span>{l.label}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ))}
          </div>
        </section>
      </Band>

      {/* =================================================================== */}
      {/* 3. FINAL CTA                                                        */}
      {/* =================================================================== */}
      <section id="register" aria-labelledby="mc-final-title" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-8 sm:pt-24 sm:pb-12 text-center">
        <h2
          id="mc-final-title"
          className="font-display text-3xl sm:text-5xl font-black tracking-tight leading-[1.08] text-ink"
        >
          {MASTERCLASS_META.finalHeadline}
        </h2>

        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => openModal('final_cta')}
            className="btn btn-accent btn-lg"
          >
            <span>{MASTERCLASS_META.ctaLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Registration Modal */}
      <MasterclassRegistrationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};

export default WeekendMasterclassPage;
