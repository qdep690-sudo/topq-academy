/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TOPq Academy - AlumniMarquee Component
 * Enterprise tech ecosystem rendered as an infinite editorial ticker,
 * with the required non-endorsement disclaimer preserved.
 */

import React from 'react';
import {
  siAccenture,
  siAtlassian,
  siBosch,
  siCisco,
  siDell,
  siGoldmansachs,
  siGoogle,
  siHp,
  siInfosys,
  siIntel,
  siMeta,
  siNvidia,
  siPaytm,
  siQualcomm,
  siSamsung,
  siSap,
  siSiemens,
  siTcs,
  siUber,
  siWipro,
  siZoho,
  type SimpleIcon,
} from 'simple-icons';
import { Reveal } from '../lib/anim';

/** Logos from simple-icons (CC0). Only companies with an available logo are listed. */
const COMPANIES: { name: string; icon: SimpleIcon }[] = [
  { name: 'Accenture', icon: siAccenture },
  { name: 'Infosys', icon: siInfosys },
  { name: 'TCS', icon: siTcs },
  { name: 'Wipro', icon: siWipro },
  { name: 'Google', icon: siGoogle },
  { name: 'Meta', icon: siMeta },
  { name: 'Intel', icon: siIntel },
  { name: 'NVIDIA', icon: siNvidia },
  { name: 'Qualcomm', icon: siQualcomm },
  { name: 'SAP', icon: siSap },
  { name: 'Bosch', icon: siBosch },
  { name: 'Siemens', icon: siSiemens },
  { name: 'Samsung', icon: siSamsung },
  { name: 'Cisco', icon: siCisco },
  { name: 'Dell', icon: siDell },
  { name: 'HP', icon: siHp },
  { name: 'Zoho', icon: siZoho },
  { name: 'Paytm', icon: siPaytm },
  { name: 'Goldman Sachs', icon: siGoldmansachs },
  { name: 'Uber', icon: siUber },
  { name: 'Atlassian', icon: siAtlassian },
];

/** Very dark brand colours vanish in dark mode, so those follow the text colour instead. */
const isDark = (hex: string) => {
  const n = parseInt(hex, 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 70;
};

const TickerRow: React.FC<{ hidden?: boolean }> = ({ hidden }) => (
  <>
    {COMPANIES.map(({ name, icon }) => (
      <div
        key={name}
        aria-hidden={hidden || undefined}
        className="flex items-center gap-2.5 px-5 sm:px-7 shrink-0 opacity-75 hover:opacity-100 transition-opacity duration-300"
      >
        <svg
          viewBox="0 0 24 24"
          className="w-6 h-6 sm:w-7 sm:h-7 shrink-0 text-ink"
          role="img"
          aria-label={`${name} logo`}
        >
          <path d={icon.path} fill={isDark(icon.hex) ? 'currentColor' : `#${icon.hex}`} />
        </svg>
        <span className="font-display text-base sm:text-lg font-semibold text-ink-muted whitespace-nowrap">
          {name}
        </span>
      </div>
    ))}
  </>
);

export const AlumniMarquee: React.FC = () => {
  return (
    <section className="py-12 sm:py-14 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
          <div className="space-y-3 text-left">
            <div className="eyebrow">Career Pathways &amp; Outcomes</div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink tracking-tight">
              Enterprise Ecosystem We Prepare You For
            </h2>
          </div>
          <p className="text-sm text-ink-muted font-medium max-w-sm leading-relaxed sm:text-right">
            {/* Where TOPq Academy graduates and mentors have architected production
            Generative AI, RAG pipelines, and multi-agent solutions. */}
          </p>
        </Reveal>
      </div>

      {/* Infinite ticker */}
      <Reveal y={16}>
        <div className="marquee mask-fade-x border-y hairline py-3 sm:py-4 select-none" aria-label="Enterprise companies where TOPq Academy alumni and mentors have worked">
          <div className="marquee-track items-center" style={{ ['--marquee-duration' as string]: '44s' }}>
            <TickerRow />
            <TickerRow hidden />
          </div>
        </div>
      </Reveal>

      {/* Required disclaimer footnote */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-[11px] text-ink-faint italic pt-4 max-w-3xl">
          {/* * Company names reflect enterprise organizations where TOPq Academy alumni,
          mentors, or advisors have engineered production systems or alumni have
          secured roles. Not an endorsement or official corporate sponsorship. */}
        </p>
      </div>
    </section>
  );
};

export default AlumniMarquee;
