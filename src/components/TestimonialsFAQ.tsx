/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TOPq Academy - TestimonialsFAQ Component
 * The full-width TOPq Academy Alumni Wall (see AlumniWall), followed by the
 * admissions FAQ as a hairline accordion list.
 */

import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { Reveal } from '../lib/anim';
import { AlumniWall } from './AlumniWall';
import { FAQS } from '../data/faqs';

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
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink tracking-tight">
              Frequently Asked Questions
            </h2>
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
