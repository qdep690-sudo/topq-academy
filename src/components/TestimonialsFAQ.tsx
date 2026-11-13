/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - TestimonialsFAQ Component
 * Graduate voices as editorial pull-quotes and admissions FAQ as a
 * hairline accordion list.
 */

import React, { useState } from 'react';
import { Star, Plus } from 'lucide-react';
import { Reveal } from '../lib/anim';

const TESTIMONIALS = [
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

export const TestimonialsFAQ: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <section id="faq" className="py-20 sm:py-28 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
        {/* Testimonials */}
        <div>
          <Reveal className="text-center space-y-5 mb-12 sm:mb-16">
            <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full surface-tint text-xs font-bold text-ink">
              <span className="flex items-center gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-[var(--gold)] text-[var(--gold)]" />
                ))}
              </span>
              <span>Rated 4.9/5 by 2,000+ Engineers</span>
            </div>

            <h2 className="font-display text-4xl sm:text-5xl font-bold text-ink tracking-tight leading-[1.05]">
              Hear from Our <span className="text-aurora">Graduated Cohorts</span>
            </h2>
            <p className="text-sm sm:text-base text-ink-muted font-medium max-w-2xl mx-auto leading-relaxed">
              Discover how engineers transitioned from traditional roles into
              high-growth AI architect and agentic engineering positions.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-left">
            {TESTIMONIALS.map((item, idx) => (
              <Reveal key={idx} y={40} delay={idx * 0.1} className="h-full">
                <figure className="surface-card rounded-[1.5rem] p-7 sm:p-8 h-full flex flex-col justify-between relative overflow-hidden group transition-all duration-300 hover:-translate-y-1.5">
                  {/* Oversized quote ornament */}
                  <span
                    aria-hidden="true"
                    className="absolute -top-6 -left-2 font-display text-[7rem] leading-none font-bold text-accent opacity-[0.08] select-none pointer-events-none"
                  >
                    "
                  </span>

                  <blockquote className="relative text-[0.8125rem] sm:text-sm text-ink font-medium leading-relaxed pt-6">
                    {item.content}
                  </blockquote>

                  <figcaption className="pt-5 mt-7 border-t hairline flex items-center gap-3.5">
                    <span className="w-10 h-10 rounded-full panel-invert font-display font-bold text-xs flex items-center justify-center shrink-0">
                      {item.avatar}
                    </span>
                    <span>
                      <span className="block text-sm font-bold text-ink">{item.name}</span>
                      <span className="block text-xs text-ink-muted font-medium">
                        {item.role} · <span className="text-accent font-bold">{item.company}</span>
                      </span>
                    </span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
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
