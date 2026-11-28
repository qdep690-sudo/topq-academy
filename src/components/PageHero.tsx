/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - PageHero Component
 * Shared editorial page header for interior routes, rendered directly
 * over the 3D mountain scene with a readability scrim.
 */

import React from 'react';
import { Reveal, SplitWords } from '../lib/anim';
import { Breadcrumbs } from './Breadcrumbs';

interface PageHeroProps {
  kicker: React.ReactNode;
  kickerIcon?: React.ElementType;
  titleLine1: string;
  titleLine2: string;
  /** Optional supporting line under the H1 (not part of the heading). */
  tagline?: string;
  description: string;
  children?: React.ReactNode; // action buttons
}

export const PageHero: React.FC<PageHeroProps> = ({
  kicker,
  kickerIcon: KickerIcon,
  titleLine1,
  titleLine2,
  tagline,
  description,
  children,
}) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 sm:pt-16 sm:pb-20 relative">
      <div className="max-w-3xl relative text-left">
        <div className="absolute -inset-8 heading-scrim blur-2xl -z-10 pointer-events-none rounded-[3rem]" />

        <Reveal y={16}>
          <Breadcrumbs className="mb-5" />
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full surface-raised text-[11px] font-mono font-semibold uppercase tracking-wider text-ink">
            {KickerIcon && <KickerIcon className="w-3.5 h-3.5 text-accent" />}
            <span>{kicker}</span>
          </div>
        </Reveal>

        <h1 className="font-display mt-6 text-4xl sm:text-6xl font-bold tracking-tight leading-[1.06] text-ink">
          <SplitWords text={titleLine1} />
          {/* the space keeps the two lines as separate words in the H1's text */}{' '}
          <br />
          <SplitWords text={titleLine2} delay={0.15} wordClassName={() => 'text-aurora'} />
        </h1>

        {tagline && (
          <Reveal delay={0.25} y={12}>
            <p className="mt-4 font-display text-xl sm:text-2xl font-semibold tracking-tight text-ink-muted">{tagline}</p>
          </Reveal>
        )}

        <Reveal delay={0.35} y={18}>
          <p className="mt-5 text-sm sm:text-base text-ink-muted font-medium max-w-2xl leading-relaxed">
            {description}
          </p>
        </Reveal>

        {children && (
          <Reveal delay={0.5} y={16} className="mt-7 flex flex-wrap gap-3.5">
            {children}
          </Reveal>
        )}
      </div>
    </div>
  );
};

export default PageHero;
