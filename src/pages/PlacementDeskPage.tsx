/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - Dedicated Placement Desk Page (/placementdesk)
 */

import React, { useState } from 'react';
import { TopQAdvantage } from '../components/TopQAdvantage';
import { AlumniMarquee } from '../components/AlumniMarquee';
import { TestimonialsFAQ } from '../components/TestimonialsFAQ';
import { LeadCaptureForm } from '../components/LeadCaptureForm';
import { EnrollModal } from '../components/EnrollModal';
import { PageHero } from '../components/PageHero';
import { Band } from '../components/Band';
import { Award, GraduationCap } from 'lucide-react';

export const PlacementDeskPage: React.FC = () => {
  const [isEnrollOpen, setIsEnrollOpen] = useState(false);

  return (
    <div className="text-left pb-10">
      <PageHero
        kicker="100% Career & Placement Guarantee Support"
        kickerIcon={Award}
        titleLine1="TopQ Placement Desk &"
        titleLine2="Hiring Partner Ecosystem"
        description="From technical mock rounds with senior architects to direct interview rounds across our 500+ enterprise network in Bengaluru, Mysore, and remote global hubs."
      >
        <button onClick={() => setIsEnrollOpen(true)} className="btn btn-accent">
          <GraduationCap className="w-4 h-4" />
          <span>Apply for Placement Cohort</span>
        </button>
      </PageHero>

      {/* Hiring Marquee */}
      <Band>
        <AlumniMarquee />
      </Band>

      <div aria-hidden="true" className="h-[16svh] sm:h-[22svh]" />

      {/* The TopQ Advantage */}
      <Band>
        <TopQAdvantage />
      </Band>

      <div aria-hidden="true" className="h-[16svh] sm:h-[22svh]" />

      {/* Verified Reviews & FAQs + Lead Capture */}
      <Band translucent>
        <TestimonialsFAQ />
        <LeadCaptureForm />
      </Band>

      <EnrollModal isOpen={isEnrollOpen} onClose={() => setIsEnrollOpen(false)} />
    </div>
  );
};
