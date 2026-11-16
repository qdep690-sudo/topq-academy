/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - Main Landing Page
 * Orchestrates the ascent: hero on its own paper stage, then, then
 * rounded content bands with mountain "breather" gaps between them.
 */

import React from 'react';
import { HeroSection } from '../components/HeroSection';
import { Certifications } from '../components/Certifications';
import { AlumniMarquee } from '../components/AlumniMarquee';
import { GenAIArchitecture } from '../components/GenAIArchitecture';
import { CourseTracks } from '../components/CourseTracks';
// import { CoreFeatures } from '../components/CoreFeatures';
import { IndustryInsights } from '../components/IndustryInsights';
import { TopQAdvantage } from '../components/TopQAdvantage';
// import { LeadCaptureForm } from '../components/LeadCaptureForm';
// import { TestimonialsFAQ } from '../components/TestimonialsFAQ';
import { AlumniWall } from '../components/AlumniWall';
import { Band } from '../components/Band';
// import { NewsletterSection } from '../components/NewsletterSection';

interface HomePageProps {
  onOpenGuidance: (trackName?: string) => void;
  onExploreTracks: () => void;
}

/** Open window onto the site-wide mountain background between content panels */
const MountainGap: React.FC = () => (
  <div aria-hidden="true" className="h-[22svh] sm:h-[30svh]" />
);

export const HomePage: React.FC<HomePageProps> = ({ onOpenGuidance, onExploreTracks }) => {
  return (
    <div>
      {/* Hero on its own paper stage */}
      <HeroSection onExploreTracks={onExploreTracks} />

      <MountainGap />

      {/* Band 1: Interactive Gen AI systems & agent pipelines */}
      <Band>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 sm:pb-24">
          <GenAIArchitecture />
        </div>
      </Band>

      <MountainGap />

      {/* Band 1b: AI Insights — research signals */}
      <Band>
        <IndustryInsights onCta={() => onOpenGuidance()} />
      </Band>

      <MountainGap />

      {/* Band 2: Learning pathways & core features */}
      <Band>
        <CourseTracks onOpenSyllabus={(track) => onOpenGuidance(track)} />
        {/* <CoreFeatures /> */}
      </Band>

      <MountainGap />

      {/* Band 3: Enterprise ecosystem (edge-to-edge strip) */}
      <Band flush>
        <AlumniMarquee />
      </Band>

      <MountainGap />

      {/* Band 3b: The TopQ Advantage (stats + career advantages) */}
      <Band>
        <TopQAdvantage />
      </Band>

      <MountainGap />

      {/* Band 4: Industry-recognized certifications */}
      <Band>
        <Certifications />
      </Band>


      <MountainGap />

      {/* Band 5: Zone 5 — Application form, testimonials & FAQs */}
      <Band translucent>
        {/* <LeadCaptureForm /> */}
        {/* <TestimonialsFAQ /> (alumni wall + FAQ); only the alumni wall is shown on home */}
        <AlumniWall />
        {/* <NewsletterSection /> (its content is commented out; the empty section only added padding) */}
      </Band>

      {/* Final window: the summit comes into view above the footer */}
      <MountainGap />
    </div>
  );
};
