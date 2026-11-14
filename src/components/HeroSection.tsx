/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - HeroSection Component
 * Full-bleed editorial hero over the 3D mountain scene:
 * - Word-by-word headline reveal, staggered supporting content
 * - Value pillars, dual CTAs, verified placement footnote
 * - Certificate callout re-imagined as an inverted "credential strip"
 */

import React from 'react';
import { ArrowRight, CheckCircle2, ChevronDown } from 'lucide-react';
import { Reveal, SplitWords } from '../lib/anim';

interface HeroSectionProps {
  onOpenGuidance: () => void;
  onExploreTracks: () => void;
}

/**
 * Cloud platforms shown on the credential panel. Official logos live in
 * public/assets/logos and are used under the team's brand permission.
 */
const CLOUD_PROVIDERS = [
  { name: 'AWS', kicker: 'Amazon Web Services', logo: '/assets/logos/aws.png', desc: 'Deploy agents on Bedrock, Lambda & ECS.' },
  { name: 'Google Cloud', kicker: 'GCP', logo: '/assets/logos/gcp.png', desc: 'Ship Vertex AI and Cloud Run services.' },
  { name: 'Azure', kicker: 'Microsoft', logo: '/assets/logos/azure.png', desc: 'Run Azure OpenAI and Container Apps.' },
];

export const HeroSection: React.FC<HeroSectionProps> = ({
  onOpenGuidance,
  onExploreTracks,
}) => {
  return (
    <section
      id="hero"
      className="relative pt-8 pb-14 md:pt-16 md:pb-20"
      aria-label="Hero Introduction"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl relative z-10">
          {/* Soft readability backing over the 3D scene */}
          <div className="absolute -inset-8 heading-scrim blur-2xl -z-10 pointer-events-none rounded-[3rem]" />

          {/* Cohort kicker */}
          <Reveal y={16}>
            <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full surface-raised text-[11px] font-mono font-semibold tracking-wider text-ink uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-pulse shrink-0" />
              <span>TopQ-Inverse'26</span>
              <span aria-hidden="true" className="text-ink-faint">/</span>
              <span className="text-ink-muted normal-case tracking-normal font-sans">
                Gen AI &amp; Multi-Agent Engineering Cohorts
              </span>
            </div>
          </Reveal>

          {/* Headline */}
          <h1
            className="font-display mt-6 text-[2.6rem] leading-[1.04] sm:text-6xl lg:text-7xl font-bold tracking-tight text-ink"
            style={{ textWrap: 'balance' }}
          >
            <SplitWords text="Learn In–Demand Skills." wordClassName={(w) =>
              w === 'In–Demand' || w === 'Skills.' ? 'text-aurora' : undefined
            } />
            <br />
            <SplitWords text="Build Your Tech Career." delay={0.2} />
          </h1>

          {/* Subtitle */}
          <Reveal delay={0.45} y={20}>
            <p className="mt-6 text-base sm:text-lg text-ink-muted font-medium leading-relaxed max-w-2xl">
              Build production-grade Gen AI systems, RAG pipelines, autonomous
              multi-agent swarms with LangGraph, and prepare for your next career
              with industry certification in Mysore &amp; Online.
            </p>
          </Reveal>

          {/* Value checklist */}
          <Reveal delay={0.55} stagger={0.08} className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-[0.8125rem] font-semibold text-ink">
            {['100% Placement Assistance*', 'Hands-on Experience', 'Internship Opportunities'].map(
              (label) => (
                <span key={label} className="inline-flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-accent-2 shrink-0" />
                  <span>{label}</span>
                </span>
              )
            )}
          </Reveal>

          {/* CTAs */}
          <Reveal delay={0.65} y={18} className="mt-8 flex flex-wrap items-center gap-3.5">
            <button onClick={onExploreTracks} className="btn btn-accent btn-lg">
              <span>Explore Programs</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button onClick={onOpenGuidance} className="btn btn-ghost btn-lg surface-raised !border-0">
              <span>Our Journey</span>
              <ArrowRight className="w-3.5 h-3.5 opacity-60" />
            </button>
          </Reveal>

          {/* Footnote */}
          <Reveal delay={0.8} y={10}>
            <p className="mt-5 text-[11px] text-ink-muted max-w-xl leading-relaxed">
              * Placement assistance includes unlimited 1:1 resume audits, portfolio
              reviews, and direct referral interview rounds with partner tech firms
              until placement.
            </p>
          </Reveal>
        </div>

        {/* Credential strip — inverted panel */}
        <Reveal y={44} className="mt-16 sm:mt-20">
          <div className="panel-invert grain relative rounded-[1.75rem] p-7 sm:p-10 overflow-hidden">
            {/* Aurora wash ornament */}
            <div
              aria-hidden="true"
              className="absolute -top-32 -right-24 w-96 h-96 rounded-full opacity-25 blur-3xl pointer-events-none"
              style={{ background: 'radial-gradient(circle, var(--accent) 0%, transparent 65%)' }}
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-40 -left-24 w-96 h-96 rounded-full opacity-20 blur-3xl pointer-events-none"
              style={{ background: 'radial-gradient(circle, var(--accent-2) 0%, transparent 65%)' }}
            />

            <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 space-y-3">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] opacity-70">
                  Industry Accredited
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
                  Professional Certificate in Generative &amp; Agentic AI
                </h2>
                <p className="text-[0.8125rem] opacity-75 leading-relaxed">
                  Co-designed with principal architects from top tech firms to
                  transition engineers into high-value AI roles.
                </p>
              </div>

              <div className="lg:col-span-7 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {CLOUD_PROVIDERS.map((provider, i) => (
                    <div
                      key={provider.name}
                      className="cloud-card rounded-2xl p-5 flex flex-col gap-4"
                      style={{ animationDelay: `${i * 0.6}s` }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="cloud-logo-tile">
                          <img
                            src={provider.logo}
                            alt={`${provider.name} logo`}
                            className="h-8 w-auto max-w-[7rem] object-contain"
                            loading="lazy"
                          />
                        </span>
                        <span
                          className="cloud-dot bg-[var(--accent-2)]"
                          style={{ animationDelay: `${i * 0.4}s` }}
                          aria-hidden="true"
                        />
                      </div>
                      <div>
                        <div className="font-mono text-[10px] uppercase tracking-[0.2em] opacity-60">
                          {provider.kicker}
                        </div>
                        <div className="font-display text-lg font-bold mt-1">{provider.name}</div>
                      </div>
                      <p className="text-xs opacity-65 leading-relaxed">{provider.desc}</p>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] opacity-60 leading-relaxed">
                  {/* Provider names are trademarks of their respective owners. TopQ Academy is not
                  affiliated with, sponsored by, or endorsed by Amazon Web Services, Google Cloud,
                  or Microsoft. */}
                </p>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Scroll cue */}
        <div className="pt-10 flex items-center justify-center">
          <a
            href="#tracks"
            className="group inline-flex flex-col items-center gap-1.5 font-mono text-[10px] font-semibold tracking-[0.3em] uppercase text-ink-muted hover:text-accent transition-colors"
          >
            <span>Scroll to Explore Mountain Journey</span>
            <ChevronDown className="w-4 h-4 animate-bounce text-accent group-hover:translate-y-1 transition-transform" />
          </a>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
