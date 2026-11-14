/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - TestimonialsFAQ Component
 * Graduate testimonials presented as the TopQ Academy Hall of Fame (a lit,
 * curated recognition gallery with one featured inductee and two plaques),
 * followed by the admissions FAQ as a hairline accordion list.
 *
 * The Hall of Fame sits on the shared mountain background as a dark "summit
 * gallery" panel; it does not touch the global background or climber.
 */

import React, { useLayoutEffect, useRef, useState } from 'react';
import { Star, Plus, Flag, Quote } from 'lucide-react';
import { Reveal, SplitWords, gsap, prefersReducedMotion } from '../lib/anim';

interface Testimonial {
  name: string;
  role: string;
  company: string;
  avatar: string;
  content: string;
  rating: number;
  /** Shown as the large featured inductee. */
  featured?: boolean;
  /** Career milestone restated from the graduate's own testimonial. */
  milestone?: { value: string; detail: string };
}

const TESTIMONIALS: Testimonial[] = [
  {
    name: 'Julius Rao',
    role: 'Software Dev II',
    company: 'Infosys Applied AI',
    avatar: 'JR',
    content:
      'The multi-agent LangGraph architecture module gave me the real tools to construct autonomous RAG pipelines. Interviewers were blown away by my GitHub capstone project.',
    rating: 5,
  },
  {
    name: 'Jean Dsouza',
    role: 'Senior AI Engineer',
    company: 'Wipro AI Solutions',
    avatar: 'JD',
    content:
      'Unlike generic tutorials that teach only basic prompt engineering, TopQ focused on vLLM serving, vector search evaluation, and production LLMOps. Completely changed my trajectory.',
    rating: 5,
  },
  {
    name: 'Leena Hosur',
    role: 'Agentic Workflow Dev',
    company: 'Capgemini Digital',
    avatar: 'LH',
    content:
      'The 1-on-1 mentorship at Saraswathipuram campus gave me direct insights from architects. Secured an offer in the ₹11 LPA bracket within 45 days of completing my capstone.',
    rating: 5,
    featured: true,
    milestone: { value: '₹11 LPA bracket offer', detail: 'Within 45 days of completing the capstone' },
  },
];

const FAQS = [
  {
    q: 'What are the prerequisites for the Gen AI & Multi-Agent engineering tracks?',
    a: 'Basic programming familiarity (Python or TypeScript) is helpful. For beginners, we provide a 2-week preparatory foundation covering loops, asynchronous programming, and Git before starting the transformer and agentic modules.',
  },
  {
    q: 'Are the batches conducted online or in-person at the Mysore campus?',
    a: 'Both options are available! You can join offline batches at our state-of-the-art campus in Saraswathipuram, Mysore, or join live interactive online batches with dedicated virtual lab assistants.',
  },
  {
    q: 'How does the 100% placement assistance work?',
    a: 'Our Placement Desk conducts 1:1 technical mock interviews, resume and GitHub audits, and schedules direct interview rounds with our 500+ hiring partner enterprises until you successfully receive an offer.',
  },
  {
    q: 'Will I receive an accredited certification upon completion?',
    a: 'Yes. Upon successfully defending your Capstone Project before our industry panel, you receive the accredited TopQ Professional Certificate in Generative & Agentic AI with verifiable credentials.',
  },
  {
    q: 'Are no-cost EMI and installment options supported?',
    a: 'Yes, we provide flexible payment plans including 0% interest monthly installments and corporate sponsorship assistance.',
  },
];

const FEATURED = TESTIMONIALS.find((t) => t.featured) ?? TESTIMONIALS[0];
const PLAQUES = TESTIMONIALS.filter((t) => t !== FEATURED);

/** Tracks the pointer so each card's gold spotlight follows the cursor. */
const trackPointer = (e: React.PointerEvent<HTMLElement>) => {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${e.clientX - r.left}px`);
  el.style.setProperty('--my', `${e.clientY - r.top}px`);
};

const Stars: React.FC<{ count: number }> = ({ count }) => (
  <span className="flex items-center gap-0.5" aria-label={`Rated ${count} out of 5`}>
    {[...Array(count)].map((_, i) => (
      <Star key={i} className="w-3 h-3 fill-[#e2b25a] text-[#e2b25a]" aria-hidden="true" />
    ))}
  </span>
);

const Portrait: React.FC<{ initials: string; size: 'lg' | 'md' }> = ({ initials, size }) => (
  <div
    className={`hof-portrait shrink-0 ${
      size === 'lg' ? 'w-28 h-36 sm:w-36 sm:h-44 lg:w-44 lg:h-56' : 'w-20 h-24 sm:w-24 sm:h-28'
    }`}
    data-hof-portrait
    aria-hidden="true"
  >
    <div className="hof-portrait__inner">
      <span
        className={`hof-portrait__mono font-display font-bold tracking-tight ${
          size === 'lg' ? 'text-5xl sm:text-6xl lg:text-7xl' : 'text-3xl sm:text-4xl'
        }`}
      >
        {initials}
      </span>
    </div>
  </div>
);

export const TestimonialsFAQ: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const hofRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const root = hofRef.current;
    if (!root || prefersReducedMotion()) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      const gallery = root.querySelector<HTMLElement>('[data-hof-gallery]');
      const lights = gsap.utils.toArray<HTMLElement>('[data-hof-light]');

      // Lighting: illuminates as the hall scrolls in, dims as it leaves.
      gsap
        .timeline({
          scrollTrigger: { trigger: root, start: 'top 90%', end: 'bottom 10%', scrub: 0.8 },
        })
        .fromTo(lights, { opacity: 0.1 }, { opacity: 1, duration: 0.35, ease: 'power1.out' })
        .to(lights, { opacity: 1, duration: 0.4 })
        .to(lights, { opacity: 0.35, duration: 0.25, ease: 'power1.in' });

      // Title block: eyebrow rules draw out, copy rises in.
      gsap.fromTo(
        '[data-hof-rule]',
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 1.2,
          ease: 'power3.out',
          scrollTrigger: { trigger: root, start: 'top 78%', once: true },
        }
      );
      gsap.fromTo(
        '[data-hof-intro]',
        { autoAlpha: 0, y: 22 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.9,
          ease: 'power3.out',
          stagger: 0.12,
          clearProps: 'transform',
          scrollTrigger: { trigger: root, start: 'top 78%', once: true },
        }
      );

      if (!gallery) return;

      // Recognition displays rise into place one after another, with depth.
      gsap.fromTo(
        '[data-hof-card]',
        { autoAlpha: 0, y: 70, rotateX: 9, transformPerspective: 1200, transformOrigin: '50% 100%' },
        {
          autoAlpha: 1,
          y: 0,
          rotateX: 0,
          duration: 1.15,
          ease: 'power3.out',
          stagger: 0.2,
          clearProps: 'transform',
          scrollTrigger: { trigger: gallery, start: 'top 82%', once: true },
        }
      );

      // Portraits unveil bottom-up behind a mask.
      gsap.fromTo(
        '[data-hof-portrait]',
        { clipPath: 'inset(100% 0% 0% 0% round 1.1rem)' },
        {
          clipPath: 'inset(0% 0% 0% 0% round 1.1rem)',
          duration: 1.1,
          ease: 'power4.out',
          stagger: 0.2,
          delay: 0.3,
          clearProps: 'clipPath',
          scrollTrigger: { trigger: gallery, start: 'top 82%', once: true },
        }
      );

      // Subtle parallax depth between the featured inductee and the plaques
      // (desktop only; stacked mobile layout stays still).
      mm.add('(min-width: 1024px)', () => {
        gsap.utils.toArray<HTMLElement>('[data-hof-depth]').forEach((el) => {
          const d = Number(el.dataset.hofDepth) || 0;
          gsap.fromTo(
            el,
            { y: -d },
            {
              y: d,
              ease: 'none',
              scrollTrigger: { trigger: gallery, start: 'top bottom', end: 'bottom top', scrub: 0.7 },
            }
          );
        });
      });
    }, root);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  return (
    <section id="faq" className="py-20 sm:py-28 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
        {/* Hall of Fame */}
        <div>
          {/* Summit marker: ties the hall into the climb on the mountain background */}
          <Reveal y={16} className="flex flex-col items-center mb-6" aria-hidden="true">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full surface-raised font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-ink">
              <Flag className="w-3.5 h-3.5 text-accent" />
              Summit Milestone
            </span>
            <span className="w-px h-10 bg-gradient-to-b from-[var(--accent)] to-[#e2b25a] opacity-70" />
          </Reveal>

          <div
            ref={hofRef}
            id="hall-of-fame"
            className="hof-stage grain relative rounded-[2rem] overflow-hidden px-5 py-14 sm:px-10 sm:py-20 lg:px-14"
            aria-labelledby="hof-title"
          >
            {/* Lighting rig */}
            <div aria-hidden="true" className="hof-light-rig">
              <div data-hof-light className="hof-spot" />
              <div data-hof-light className="hof-beam hof-beam--l" />
              <div data-hof-light className="hof-beam hof-beam--r" />
              <div data-hof-light className="hof-floor" />
            </div>

            {/* Title */}
            <div className="relative text-center max-w-3xl mx-auto mb-12 sm:mb-16">
              <div className="flex items-center justify-center gap-3 sm:gap-4">
                <span data-hof-rule className="hof-rule origin-right" />
                <span
                  data-hof-intro
                  className="font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.32em] text-[#e2b25a] whitespace-nowrap"
                >
                  TopQ Academy Hall of Fame
                </span>
                <span data-hof-rule className="hof-rule origin-left" />
              </div>

              <h2
                id="hof-title"
                className="font-display mt-6 text-[2.1rem] leading-[1.06] sm:text-5xl lg:text-[3.4rem] font-bold tracking-tight text-[#f5efe4]"
                style={{ textWrap: 'balance' }}
              >
                <SplitWords
                  text="Celebrating the Engineers Shaping the Future of AI"
                  start="top 85%"
                  wordClassName={(w) => (['Future', 'of', 'AI'].includes(w) ? 'hof-gold-text' : undefined)}
                />
              </h2>

              <p data-hof-intro className="mt-5 text-sm sm:text-base font-medium text-[rgba(245,239,228,0.7)]">
                Real people. Remarkable journeys. Extraordinary careers.
              </p>

              <div
                data-hof-intro
                className="mt-6 inline-flex items-center gap-2.5 px-4 py-2 rounded-full border border-[rgba(226,178,90,0.25)] bg-[rgba(226,178,90,0.06)] text-xs font-bold text-[#f5efe4]"
              >
                <Stars count={5} />
                <span>Rated 4.9/5 by 2,000+ Engineers</span>
              </div>
            </div>

            {/* Recognition gallery */}
            <div data-hof-gallery className="relative grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 text-left">
              {/* Featured inductee */}
              <div data-hof-depth="-18" className="lg:col-span-7">
                <figure
                  data-hof-card
                  onPointerMove={trackPointer}
                  className="hof-card hof-card--featured h-full p-6 sm:p-9 flex flex-col"
                >
                  <div className="relative flex items-center justify-between gap-3 mb-6 sm:mb-8">
                    <span className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-[#e2b25a]">
                      <span className="hof-dot" aria-hidden="true" />
                      Featured Inductee
                    </span>
                    <Stars count={FEATURED.rating} />
                  </div>

                  <div className="relative flex flex-col sm:flex-row gap-6 sm:gap-8 sm:items-end">
                    <Portrait initials={FEATURED.avatar} size="lg" />
                    <figcaption className="min-w-0">
                      <span className="hof-name block font-display text-3xl sm:text-[2.6rem] font-bold leading-[1.05] tracking-tight text-[#f5efe4]">
                        {FEATURED.name}
                      </span>
                      <span className="block mt-2 text-sm sm:text-base font-semibold text-[rgba(245,239,228,0.78)]">
                        {FEATURED.role}
                      </span>
                      <span className="hof-company inline-flex items-center mt-3 px-3 py-1 rounded-full text-xs font-bold tracking-wide">
                        {FEATURED.company}
                      </span>
                    </figcaption>
                  </div>

                  {FEATURED.milestone && (
                    <div className="hof-milestone relative mt-7 sm:mt-8 rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 sm:gap-4">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[rgba(245,239,228,0.55)]">
                        Career milestone
                      </span>
                      <span className="sm:text-right">
                        <span className="block font-display text-lg sm:text-xl font-bold hof-gold-text">
                          {FEATURED.milestone.value}
                        </span>
                        <span className="block text-xs font-medium text-[rgba(245,239,228,0.6)]">
                          {FEATURED.milestone.detail}
                        </span>
                      </span>
                    </div>
                  )}

                  <blockquote className="relative mt-7 sm:mt-9 flex-1 flex gap-3 lg:gap-4">
                    <Quote className="w-5 h-5 lg:w-6 lg:h-6 shrink-0 text-[#e2b25a] opacity-70 mt-1" aria-hidden="true" />
                    <p className="hof-quote text-base sm:text-lg lg:text-[1.2rem] font-medium leading-relaxed lg:leading-[1.65]">
                      {FEATURED.content}
                    </p>
                  </blockquote>
                </figure>
              </div>

              {/* Recognition plaques */}
              <div className="lg:col-span-5 flex flex-col gap-5 lg:gap-6">
                {PLAQUES.map((item, idx) => (
                  <div key={item.name} data-hof-depth={idx === 0 ? '10' : '26'} className="flex-1">
                    <figure
                      data-hof-card
                      onPointerMove={trackPointer}
                      className="hof-card h-full p-6 sm:p-7 flex flex-col"
                    >
                      <div className="relative flex items-start gap-5">
                        <Portrait initials={item.avatar} size="md" />
                        <figcaption className="min-w-0 pt-1">
                          <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[rgba(226,178,90,0.75)]">
                            Inductee No. {String(idx + 2).padStart(2, '0')}
                          </span>
                          <span className="hof-name block mt-1.5 font-display text-xl sm:text-2xl font-bold leading-tight text-[#f5efe4]">
                            {item.name}
                          </span>
                          <span className="block mt-1 text-xs sm:text-sm font-semibold text-[rgba(245,239,228,0.75)]">
                            {item.role}
                          </span>
                          <span className="hof-company inline-flex items-center mt-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide">
                            {item.company}
                          </span>
                        </figcaption>
                      </div>

                      <blockquote className="relative mt-5 pt-5 border-t border-[rgba(226,178,90,0.16)] flex-1">
                        <p className="hof-quote text-[0.8125rem] sm:text-sm font-medium leading-relaxed">
                          “{item.content}”
                        </p>
                      </blockquote>

                      <div className="relative mt-4">
                        <Stars count={item.rating} />
                      </div>
                    </figure>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* FAQ */}
        <div className="max-w-3xl mx-auto">
          <Reveal className="text-center space-y-3 mb-10">
            <div className="eyebrow eyebrow--center mx-auto justify-center">
              Good Questions. Clear Answers.
            </div>
            <h3 className="font-display text-3xl sm:text-4xl font-bold text-ink tracking-tight">
              Frequently Asked Questions
            </h3>
          </Reveal>

          <Reveal stagger={0.08} className="border-t hairline text-left">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="border-b hairline">
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full py-5 sm:py-6 flex items-center justify-between gap-5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-lg cursor-pointer group"
                  >
                    <span className={`text-sm sm:text-base font-bold transition-colors ${isOpen ? 'text-accent' : 'text-ink group-hover:text-accent'}`}>
                      {faq.q}
                    </span>
                    <span
                      className={`w-8 h-8 rounded-full border hairline-strong flex items-center justify-center shrink-0 transition-all duration-300 ${
                        isOpen ? 'bg-[var(--brand)] border-transparent text-[var(--brand-ink)] rotate-45' : 'text-ink-muted group-hover:border-[var(--accent)]'
                      }`}
                    >
                      <Plus className="w-4 h-4" />
                    </span>
                  </button>

                  <div
                    className={`grid transition-all duration-400 ease-out ${
                      isOpen ? 'grid-rows-[1fr] opacity-100 pb-6' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="text-xs sm:text-sm text-ink-muted font-medium leading-relaxed max-w-2xl">
                        {faq.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </Reveal>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsFAQ;
