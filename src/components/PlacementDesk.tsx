/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - PlacementDesk Component
 * Outcome stats with animated counters and the placement journey as a
 * numbered four-step process line.
 */

import React from 'react';
import { UserCheck, GitBranch, Video, Send } from 'lucide-react';
import { Reveal, Counter } from '../lib/anim';

const PROCESS = [
  {
    index: '01',
    kicker: 'CAREER MENTORSHIP',
    title: '1-on-1 AI Mentorship',
    desc: 'Personalized career roadmaps, weekly code reviews, and direct 1-on-1 mentorship with senior AI engineers.',
    icon: UserCheck,
  },
  {
    index: '02',
    kicker: 'PORTFOLIO LAB',
    title: 'GitHub AI Portfolio',
    desc: 'Build production-ready open source Gen AI repositories with live cloud endpoints, traces, and documentation.',
    icon: GitBranch,
  },
  {
    index: '03',
    kicker: 'INTERVIEW READINESS',
    title: 'Mock AI Interviews',
    desc: 'Technical mock coding sessions, prompt optimization cases, and LangGraph system design whiteboarding.',
    icon: Video,
  },
  {
    index: '04',
    kicker: 'INDUSTRY PIPELINE',
    title: 'Direct Referrals',
    desc: 'Access our network of hiring partner companies actively recruiting prompt engineers, R&D devs, and agentic developers.',
    icon: Send,
  },
];

export const PlacementDesk: React.FC = () => {
  return (
    <section id="placement" className="py-20 sm:py-28 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/*
        Section header ("Own Your Next High-Growth Role"), commented out for now.
        <Reveal className="max-w-3xl space-y-4 mb-12 sm:mb-16 text-left">
          <div className="eyebrow">Placement Support &amp; Guidance Desk</div>
          <h2 className="font-display text-4xl sm:text-5xl font-bold text-ink tracking-tight leading-[1.05]">
            Own Your Next <span className="text-aurora">High-Growth Role</span>
          </h2>
          <p className="text-sm sm:text-base text-ink-muted font-medium leading-relaxed">
            TopQ Academy bridges the gap between academic theory and real-world
            Gen AI engineering with comprehensive, personalized mentorship in
            Saraswathipuram, Mysore and Online.
          </p>
        </Reveal>
        */}

        {/* Headline stats row */}
        <Reveal stagger={0.12} className="grid grid-cols-1 md:grid-cols-3 border-y hairline divide-y md:divide-y-0 md:divide-x divide-[var(--line)] mb-16 sm:mb-20">
          <div className="py-8 md:py-10 md:px-8 first:pl-0 text-left">
            <div className="font-display text-5xl sm:text-6xl font-bold text-aurora tracking-tight tabular-nums">
              1 : 1
            </div>
            <div className="text-sm font-bold text-ink mt-2">Personal AI Mentorship</div>
            <p className="text-xs text-ink-muted font-medium mt-1">
              Customized learning pace with dedicated technical staff
            </p>
          </div>

          <div className="py-8 md:py-10 md:px-8 text-left">
            <div className="font-display text-5xl sm:text-6xl font-bold text-ink tracking-tight tabular-nums">
              ₹6–13L
            </div>
            <div className="text-sm font-bold text-ink mt-2">Projected Salary Band</div>
            <p className="text-xs text-ink-muted font-medium mt-1">
              Entry to mid-level Gen AI engineer packages in India
            </p>
          </div>

          <div className="py-8 md:py-10 md:px-8 text-left">
            <div className="font-display text-5xl sm:text-6xl font-bold tracking-tight tabular-nums">
              <Counter to={50} suffix="+" className="text-aurora" />
            </div>
            <div className="text-sm font-bold text-ink mt-2">Top Tech Companies</div>
            <p className="text-xs text-ink-muted font-medium mt-1">
              Active recruitment tie-ups and referral partnerships
            </p>
          </div>
        </Reveal>

        {/* Four-step process */}
        <div className="relative">
          {/* Connector line (desktop) */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-[1.4rem] left-[6%] right-[6%] h-px bg-gradient-to-r from-transparent via-[var(--line-strong)] to-transparent"
          />

          <Reveal stagger={0.14} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6 text-left">
            {PROCESS.map((step) => {
              const Icon = step.icon;
              return (
                <div key={step.index} className="relative group">
                  <div className="relative z-10 w-11 h-11 rounded-full panel-invert flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300">
                    <Icon className="w-4.5 h-4.5" />
                  </div>

                  <div className="font-mono text-[10px] font-bold tracking-[0.18em] text-accent mb-1.5">
                    {step.index}. {step.kicker}
                  </div>
                  <h3 className="font-display text-lg font-bold text-ink mb-2">
                    {step.title}
                  </h3>
                  <p className="text-xs text-ink-muted leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              );
            })}
          </Reveal>
        </div>

        {/* Footnote */}
        <p className="text-[11px] text-ink-faint italic pt-12 max-w-3xl">
          * Projected salary bands (₹6–13L) and referral pipeline figures based
          on 2024–2025 entry-to-mid career Generative AI and LLMOps compensation
          benchmarks in India.
        </p>
      </div>
    </section>
  );
};

export default PlacementDesk;
