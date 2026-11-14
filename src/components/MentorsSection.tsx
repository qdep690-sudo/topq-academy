/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - MentorsSection Component
 * Faculty profiles as editorial tiles with duotone monograms, plus the
 * key outcomes strip with animated counters.
 *
 * NOTE: The faculty header and mentor tiles are commented out for now.
 * Only the outcomes strip (placement rate, hiring partners, learning
 * community) is rendered.
 */

import React from 'react';
import { Reveal, Counter } from '../lib/anim';

/*
const MENTORS = [
  {
    name: 'Rupesh Attraknee',
    role: 'Principal AI Architect',
    prev: 'Ex-Thoughtworks & Cisco',
    expertise: 'LangGraph, Multi-Agent Swarms',
    avatar: 'RA',
    color: 'from-orange-500 to-red-600',
  },
  {
    name: 'Rishi Madhavan',
    role: 'Staff Gen AI Engineer',
    prev: 'Ex-Microsoft AI Core',
    expertise: 'Enterprise RAG & Hybrid Search',
    avatar: 'RM',
    color: 'from-neutral-700 to-neutral-950',
  },
  {
    name: 'Jayamohan Edwards',
    role: 'Head of Machine Learning',
    prev: 'Ex-Amazon AWS Bedrock',
    expertise: 'vLLM, Model Quantization',
    avatar: 'JE',
    color: 'from-amber-500 to-orange-600',
  },
  {
    name: 'Rout-Ravinchand',
    role: 'LLMOps & Infrastructure Lead',
    prev: 'Open Source Contributor',
    expertise: 'LangSmith, Tracing, Eval Pipelines',
    avatar: 'RR',
    color: 'from-stone-500 to-stone-800',
  },
];
*/

export const MentorsSection: React.FC = () => {
  return (
    <section id="mentors" className="py-20 sm:py-28 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/*
        Faculty section header and mentor tiles, commented out for now.
        <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-12 sm:mb-16">
          <div className="lg:col-span-7 space-y-4 text-left">
            <div className="eyebrow">Real Mentorship from Real Practitioners</div>
            <h2 className="font-display text-4xl sm:text-5xl font-bold text-ink tracking-tight leading-[1.05]">
              Learn from Industry <span className="text-aurora">Experts &amp; Pioneers</span>
            </h2>
          </div>
          <p className="lg:col-span-5 text-sm sm:text-base text-ink-muted font-medium leading-relaxed lg:text-right">
            Our faculty members are active staff engineers and architects
            deploying production Gen AI systems every day.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-16 sm:mb-20">
          {MENTORS.map((m, i) => (
            <Reveal key={m.name} y={40} delay={i * 0.08} className="h-full">
              <div className="group surface-card rounded-[1.5rem] overflow-hidden h-full flex flex-col text-left transition-all duration-300 hover:-translate-y-1.5">
                <div className={`relative h-28 bg-gradient-to-tr ${m.color} flex items-end p-5 overflow-hidden`}>
                  <span
                    aria-hidden="true"
                    className="absolute -right-3 -top-7 font-display text-[7rem] font-bold leading-none text-white/15 select-none"
                  >
                    {m.avatar}
                  </span>
                  <span className="relative font-display text-2xl font-bold text-white drop-shadow-sm">
                    {m.avatar}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display text-lg font-bold text-ink group-hover:text-accent transition-colors">
                      {m.name}
                    </h3>
                    <p className="text-xs text-ink-muted font-semibold mt-0.5">{m.role}</p>

                    <div className="space-y-2 mt-4 pt-4 border-t hairline text-xs">
                      <div className="flex items-center gap-2 text-ink-muted font-medium">
                        <Building2 className="w-3.5 h-3.5 text-accent shrink-0" />
                        <span>{m.prev}</span>
                      </div>
                      <div className="flex items-center gap-2 text-ink-muted font-medium">
                        <Award className="w-3.5 h-3.5 text-accent-2 shrink-0" />
                        <span>{m.expertise}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t hairline flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] font-bold text-accent">
                    <span>1:1 Sessions Available</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-70 group-hover:opacity-100" />
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
        */}

        {/* Key placement outcomes strip */}
        <Reveal y={48}>
          <div className="panel-invert grain relative rounded-[1.75rem] px-6 py-10 sm:p-12 overflow-hidden">
            <div
              aria-hidden="true"
              className="absolute -top-36 left-1/3 w-[28rem] h-[28rem] rounded-full opacity-20 blur-3xl pointer-events-none"
              style={{ background: 'radial-gradient(circle, var(--accent) 0%, transparent 60%)' }}
            />

            <div className="relative grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8 text-center md:divide-x divide-white/10">
              <div className="space-y-2">
                <div className="font-display text-5xl sm:text-6xl font-bold tracking-tight tabular-nums">
                  <Counter to={95} suffix="%" className="text-aurora" />
                </div>
                <div className="text-sm font-bold">Placement Rate</div>
                <p className="text-xs opacity-65 font-medium">
                  Within 120 days of cohort completion
                </p>
              </div>

              <div className="space-y-2">
                <div className="font-display text-5xl sm:text-6xl font-bold tracking-tight tabular-nums">
                  <Counter to={500} suffix="+" />
                </div>
                <div className="text-sm font-bold">Hiring Partners</div>
                <p className="text-xs opacity-65 font-medium">
                  Startups to Fortune 500 tech enterprises
                </p>
              </div>

              <div className="space-y-2">
                <div className="font-display text-5xl sm:text-6xl font-bold tracking-tight tabular-nums">
                  <Counter to={10} suffix="k+" className="text-aurora" />
                </div>
                <div className="text-sm font-bold">Learners Community</div>
                <p className="text-xs opacity-65 font-medium">
                  Active alumni in Discord &amp; weekly research meetups
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

export default MentorsSection;
