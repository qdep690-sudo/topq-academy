/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TOPq Academy - CoreFeatures Component
 * "Why TOPq Academy" rendered as an asymmetric bento grid with oversized
 * index numerals and gold stat chips. The 100% Placement Assistance card
 * is highlighted as an inverted, glowing panel.
 */

import React from 'react';
import { Terminal, Briefcase, Users, FolderGit2, ArrowUpRight } from 'lucide-react';
import { Reveal } from '../lib/anim';
import { partnerCountPrefix } from '../data/placement';

const FEATURES = [
  {
    id: 'hands-on',
    index: '01',
    title: 'Hands-on Experience',
    desc: 'Write production-grade code from day one. Build on real GitHub repositories with automated CI/CD pipelines, unit tests, and rigorous PR reviews.',
    icon: Terminal,
    stat: '85% Lab Work',
    wide: true,
    highlight: false,
  },
  {
    id: 'placement',
    index: '02',
    title: '100% Placement Assistance',
    desc: `Dedicated placement desk connects you with ${partnerCountPrefix()}tech hiring partners, scheduling direct technical interviews and offer negotiation.`,
    icon: Briefcase,
    stat: '₹6–13L Band',
    wide: false,
    highlight: true,
  },
  {
    id: 'mentorship',
    index: '03',
    title: 'Expert Mentorship',
    desc: 'Weekly 1:1 mentorship from senior architects actively deploying production Gen AI architectures in tier-1 tech companies.',
    icon: Users,
    stat: '1:1 Weekly Sync',
    wide: false,
    highlight: false,
  },
  {
    id: 'projects',
    index: '04',
    title: 'Real-World Projects',
    desc: 'Construct portfolio-defining enterprise capstones: autonomous customer service swarms, document intelligence RAG, and custom fine-tuned models.',
    icon: FolderGit2,
    stat: '4 Capstones',
    wide: true,
    highlight: false,
  },
];

export const CoreFeatures: React.FC = () => {
  return (
    <section className="py-20 sm:py-28 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <Reveal className="max-w-2xl space-y-4 mb-12 sm:mb-16 text-left">
          <div className="eyebrow">Why TOPq Academy</div>
          <h2 className="font-display text-4xl sm:text-5xl font-bold text-ink tracking-tight leading-[1.05]">
            Core Program Features
          </h2>
          <p className="text-sm sm:text-base text-ink-muted font-medium leading-relaxed">
            Everything you need to bridge the gap between academic theory and
            high-performing engineering roles.
          </p>
        </Reveal>

        {/* Bento grid */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-5">
          {FEATURES.map((feat, i) => {
            const Icon = feat.icon;
            const hl = feat.highlight;
            return (
              <Reveal
                key={feat.id}
                y={40}
                delay={(i % 2) * 0.1 + Math.floor(i / 2) * 0.05}
                className={feat.wide ? 'md:col-span-3' : 'md:col-span-2'}
              >
                <div
                  className={`group rounded-[1.5rem] p-6 sm:p-8 h-full flex flex-col justify-between text-left relative overflow-hidden transition-all duration-300 hover:-translate-y-1.5 ${
                    hl
                      ? 'panel-invert grain placement-glow border-transparent'
                      : 'surface-card hover:border-[var(--accent)]'
                  }`}
                >
                  {hl && (
                    <div
                      aria-hidden="true"
                      className="absolute -top-28 -right-28 w-72 h-72 rounded-full opacity-30 blur-3xl pointer-events-none"
                      style={{ background: 'radial-gradient(circle, var(--accent) 0%, transparent 65%)' }}
                    />
                  )}

                  {/* Ghost index numeral */}
                  <span
                    aria-hidden="true"
                    className={`absolute -top-5 right-4 font-display text-[6.5rem] font-bold leading-none opacity-[0.045] group-hover:opacity-[0.09] transition-opacity select-none pointer-events-none ${
                      hl ? 'text-white' : 'text-ink'
                    }`}
                  >
                    {feat.index}
                  </span>

                  <div className="relative">
                    <div className="flex items-center justify-between mb-5">
                      <div
                        className={`feature-icon w-11 h-11 rounded-2xl flex items-center justify-center transition-colors duration-300 ${
                          hl
                            ? 'bg-white/10 text-[var(--accent-2)] group-hover:bg-[var(--accent-2)] group-hover:text-[#111]'
                            : 'bg-[var(--accent-soft)] text-accent group-hover:bg-[var(--brand)] group-hover:text-[var(--brand-ink)]'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <span
                        className={`feature-shine relative overflow-hidden font-mono text-[11px] font-bold px-2.5 py-1 rounded-lg ${
                          hl ? 'text-[var(--accent-2)]' : 'text-gold'
                        }`}
                        style={{ background: hl ? 'rgba(255,255,255,0.1)' : 'var(--gold-soft)' }}
                      >
                        {feat.stat}
                      </span>
                    </div>

                    {hl && (
                      <span className="inline-flex items-center gap-2 mb-3 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--accent-2)]">
                        <span className="placement-dot w-1.5 h-1.5 rounded-full bg-[var(--accent-2)]" aria-hidden="true" />
                        Highlighted Benefit
                      </span>
                    )}

                    <h3
                      className={`font-display text-xl sm:text-2xl font-bold mb-2.5 ${
                        hl ? 'text-aurora' : 'text-ink'
                      }`}
                    >
                      {feat.title}
                    </h3>

                    <p
                      className={`text-xs sm:text-sm font-medium leading-relaxed max-w-md ${
                        hl ? 'opacity-80' : 'text-ink-muted'
                      }`}
                    >
                      {feat.desc}
                    </p>
                  </div>

                  <div
                    className={`relative pt-5 mt-6 border-t flex items-center justify-between text-xs font-bold transition-colors ${
                      hl
                        ? 'border-white/10 text-[var(--accent-2)]'
                        : 'hairline text-ink-faint group-hover:text-accent'
                    }`}
                  >
                    <span className="font-mono uppercase tracking-[0.18em] text-[10px]">
                      {hl ? 'Get placement support' : 'Explore feature'}
                    </span>
                    <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default CoreFeatures;
