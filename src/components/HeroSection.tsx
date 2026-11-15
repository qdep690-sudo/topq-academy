/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - HeroSection Component
 * Centred editorial hero on its own paper stage (the site-wide mountain is
 * covered here and emerges below the Certifications section):
 *  - Brand descriptor that decodes into place (no pill badge)
 *  - Oversized, offset two-line headline with word reveals
 *  - Orbiting real tech logos + particle field behind the type (HeroOrbit)
 *  - 95% placement stamp and 500+ hiring partners as separate highlights
 *  - One primary CTA (Explore Programs) and a scroll cue to Certifications
 */

import React, { useEffect, useRef } from 'react';
import { ArrowRight, CheckCircle2, ArrowDown } from 'lucide-react';
import { Reveal, SplitWords, prefersReducedMotion } from '../lib/anim';
import { HeroStats } from './HeroStats';
import { HeroOrbit } from './HeroOrbit';
import { scrollToSection } from '../lib/sectionNav';

interface HeroSectionProps {
  onExploreTracks: () => void;
}

const DESCRIPTOR = 'AI ENGINEERING & TECHNOLOGY';
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>_';

/** Text that scrambles, then resolves left to right. */
const DecodeText: React.FC<{ text: string; delay?: number }> = ({ text, delay = 300 }) => {
  const ref = useRef<HTMLSpanElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    let frame = 0;
    let raf = 0;
    const total = text.length * 2.2;
    const start = window.setTimeout(function run() {
      const resolved = Math.floor(frame / 2.2);
      el.textContent = text
        .split('')
        .map((c, i) => (i < resolved || c === ' ' || c === '&' ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
        .join('');
      frame++;
      if (frame <= total) raf = requestAnimationFrame(run);
      else el.textContent = text;
    }, delay);
    return () => {
      window.clearTimeout(start);
      cancelAnimationFrame(raf);
    };
  }, [text, delay]);
  return (
    <span ref={ref} aria-label={text}>
      {text}
    </span>
  );
};

export const HeroSection: React.FC<HeroSectionProps> = ({ onExploreTracks }) => {
  const scrollToStacks = (e: React.MouseEvent) => {
    e.preventDefault();
    scrollToSection('certifications');
  };

  return (
    <section id="hero" className="hero-stage relative isolate overflow-hidden" aria-label="Hero Introduction">
      {/* Paper stage + warm glows */}
      <div aria-hidden="true" className="hero-backdrop absolute inset-0 -z-10" />

      {/* Orbiting tech logos + particles (behind the type) */}
      <HeroOrbit />

      <div className="hero-inner relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pointer-events-none">
        {/* Brand descriptor */}
        <Reveal y={10} className="hero-descriptor">
          <span className="hero-descriptor-brand">TOPQ ACADEMY</span>
          <span className="hero-descriptor-rule" aria-hidden="true" />
          <span className="hero-descriptor-text">
            <DecodeText text={DESCRIPTOR} delay={250} />
            <span className="hero-caret" aria-hidden="true" />
          </span>
        </Reveal>

        {/* Headline: two offset lines */}
        <h1 className="hero-title font-display font-bold text-ink" style={{ textWrap: 'balance' }}>
          <span className="hero-title-line hero-title-line--a">
            <SplitWords
              text="Learn In–Demand Skills."
              wordClassName={(w) => (w === 'In–Demand' || w === 'Skills.' ? 'text-aurora' : undefined)}
            />
          </span>
          <span className="hero-title-line hero-title-line--b">
            <SplitWords text="Build Your Tech Career." delay={0.2} />
          </span>
        </h1>

        <Reveal delay={0.45} y={20}>
          <p className="hero-sub mx-auto text-base sm:text-lg text-ink-muted font-medium leading-relaxed">
            Build production-grade Gen AI systems, RAG pipelines, autonomous multi-agent swarms with LangGraph,
            and prepare for your next career with industry certification in Mysore &amp; Online.
          </p>
        </Reveal>

        <Reveal
          delay={0.55}
          stagger={0.08}
          className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-[0.8125rem] font-semibold text-ink"
        >
          {['100% Placement Assistance*', 'Hands-on Experience', 'Internship Opportunities'].map((label) => (
            <span key={label} className="inline-flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-accent-2 shrink-0" />
              <span>{label}</span>
            </span>
          ))}
        </Reveal>

        <Reveal delay={0.65} y={18} className="mt-9 flex justify-center">
          <button onClick={onExploreTracks} className="btn btn-accent btn-lg pointer-events-auto hero-cta">
            <span>Explore Programs</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </Reveal>

        <Reveal delay={0.8} y={10}>
          <p className="mt-5 mx-auto text-[11px] text-ink-muted max-w-xl leading-relaxed">
            * Placement assistance includes unlimited 1:1 resume audits, portfolio reviews, and direct referral
            interview rounds with partner tech firms until placement.
          </p>
        </Reveal>

        {/* 95% stamp + 500+ partners */}
        <HeroStats />

        {/* Scroll cue */}
        <div className="pt-10 pb-8 flex justify-center">
          <a
            href="#certifications"
            onClick={scrollToStacks}
            className="pointer-events-auto group inline-flex flex-col items-center gap-1.5 font-mono text-[10px] font-semibold tracking-[0.3em] uppercase text-ink-muted hover:text-accent transition-colors"
          >
            <span>Explore Certifications</span>
            <ArrowDown className="w-4 h-4 animate-bounce text-accent" />
          </a>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
