/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - AlumniMarquee Component
 * Enterprise tech ecosystem rendered as an infinite editorial ticker,
 * with the required non-endorsement disclaimer preserved.
 */

import React from 'react';
import { Reveal } from '../lib/anim';

const COMPANIES = [
  { name: 'Infosys', division: 'Applied AI Labs' },
  { name: 'TCS', division: 'Cognitive Business' },
  { name: 'Wipro', division: 'AI Solutions' },
  { name: 'Accenture', division: 'GenAI Studio' },
  { name: 'Cognizant', division: 'Digital Systems' },
  { name: 'Capgemini', division: 'AI Engineering' },
  { name: 'Oracle', division: 'Cloud AI' },
  { name: 'Intel', division: 'Habana Labs' },
  { name: 'Meta', division: 'AI Research' },
  { name: 'IBM', division: 'Enterprise AI' },
];

const TickerRow: React.FC = () => (
  <>
    {COMPANIES.map((company) => (
      <div
        key={company.name}
        className="flex items-baseline gap-3 px-8 sm:px-10 shrink-0 group"
      >
        <span className="font-display text-2xl sm:text-4xl font-bold text-ink-faint group-hover:text-ink transition-colors duration-300 whitespace-nowrap">
          {company.name}
        </span>
        <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-ink-faint/70 whitespace-nowrap">
          {company.division}
        </span>
        <span aria-hidden="true" className="text-accent text-lg pl-6 sm:pl-8 select-none">✦</span>
      </div>
    ))}
  </>
);

export const AlumniMarquee: React.FC = () => {
  return (
    <section className="py-16 sm:py-20 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
          <div className="space-y-3 text-left">
            <div className="eyebrow">Career Pathways &amp; Outcomes</div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink tracking-tight">
              Enterprise Ecosystem We Prepare You For
            </h2>
          </div>
          <p className="text-sm text-ink-muted font-medium max-w-sm leading-relaxed sm:text-right">
            Where TopQ graduates and mentors have architected production
            Generative AI, RAG pipelines, and multi-agent solutions.
          </p>
        </Reveal>
      </div>

      {/* Infinite ticker */}
      <Reveal y={16}>
        <div className="marquee mask-fade-x border-y hairline py-7 sm:py-9 select-none" aria-label="Enterprise companies where TopQ alumni and mentors have worked">
          <div className="marquee-track items-baseline" style={{ ['--marquee-duration' as string]: '44s' }}>
            <TickerRow />
            <TickerRow />
          </div>
        </div>
      </Reveal>

      {/* Required disclaimer footnote */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-[11px] text-ink-faint italic pt-6 max-w-3xl">
          * Company names reflect enterprise organizations where TopQ alumni,
          mentors, or advisors have engineered production systems or alumni have
          secured roles. Not an endorsement or official corporate sponsorship.
        </p>
      </div>
    </section>
  );
};

export default AlumniMarquee;
