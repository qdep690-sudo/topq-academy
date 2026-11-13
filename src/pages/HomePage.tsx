/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - Main Landing Page
 * Orchestrates the ascent: a full-bleed hero over the 3D mountain, then
 * rounded content bands with mountain "breather" gaps between them.
 */

import React from 'react';
import { HeroSection } from '../components/HeroSection';
import { AlumniMarquee } from '../components/AlumniMarquee';
import { GenAIArchitecture } from '../components/GenAIArchitecture';
import { CourseTracks } from '../components/CourseTracks';
import { CoreFeatures } from '../components/CoreFeatures';
import { MentorsSection } from '../components/MentorsSection';
import { CurriculumSection } from '../components/CurriculumSection';
import { IndustryInsights } from '../components/IndustryInsights';
import { PlacementDesk } from '../components/PlacementDesk';
import { LeadCaptureForm } from '../components/LeadCaptureForm';
import { TestimonialsFAQ } from '../components/TestimonialsFAQ';
import { Band } from '../components/Band';
import { NewsletterSection } from '../components/NewsletterSection';

interface HomePageProps {
  onOpenGuidance: (trackName?: string) => void;
  onExploreTracks: () => void;
}

/** Open window onto the site-wide mountain background between content panels */
const MountainGap: React.FC = () => (
  <div aria-hidden="true" className="h-[22vh] sm:h-[30vh]" />
);

export const HomePage: React.FC<HomePageProps> = ({ onOpenGuidance, onExploreTracks }) => {
  return (
    <div>
      {/* Zone 0: Alpine Valley Stream & full-bleed hero over the mountain */}
      <HeroSection
        onOpenGuidance={() => onOpenGuidance()}
        onExploreTracks={onExploreTracks}
      />

      <MountainGap />

      {/* Band 1: Enterprise ecosystem + interactive Gen AI wave */}
      <Band>
        <AlumniMarquee />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 sm:pb-24">
          <GenAIArchitecture />
        </div>
      </Band>

      <MountainGap />

      {/* Band 2: Zone 1-2 — Learning pathways & core features */}
      <Band>
        <CourseTracks onOpenSyllabus={(track) => onOpenGuidance(track)} />
        <CoreFeatures />
      </Band>

      <MountainGap />

      {/* Band 3: Zone 3-4 — Mentors & 16-week curriculum */}
      <Band>
        <MentorsSection />
        <CurriculumSection />
      </Band>

      <MountainGap />

      {/* Band 4: Research signals & placement desk */}
      <Band>
        <IndustryInsights onCta={() => onOpenGuidance()} />
        <PlacementDesk />
      </Band>

      <MountainGap />

      {/* Band 5: Zone 5 — Application form, testimonials & FAQs */}
      <Band translucent>
        <LeadCaptureForm />
        <TestimonialsFAQ />
        <NewsletterSection />
      </Band>

      {/* Final window: the summit comes into view above the footer */}
      <MountainGap />
    </div>
  );
};
