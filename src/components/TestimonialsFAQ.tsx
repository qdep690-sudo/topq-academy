/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - TestimonialsFAQ Component
 * The full-width TopQ Alumni Wall (see AlumniWall), followed by the
 * admissions FAQ as a hairline accordion list.
 */

import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { Reveal } from '../lib/anim';
import { AlumniWall } from './AlumniWall';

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
    <>
    <AlumniWall />

    <section id="faq" className="py-20 sm:py-24 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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
    </>
  );
};

export default TestimonialsFAQ;
