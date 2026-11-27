/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - Dedicated AI Impact Page (/aiimpact)
 */

import React, { useState } from 'react';
import { IndustryInsights } from '../components/IndustryInsights';
import { LeadCaptureForm } from '../components/LeadCaptureForm';
import { EnrollModal } from '../components/EnrollModal';
import { PageHero } from '../components/PageHero';
import { Band } from '../components/Band';
import { Sparkles, GraduationCap } from 'lucide-react';

export const AIImpactPage: React.FC = () => {
  const [isEnrollOpen, setIsEnrollOpen] = useState(false);

  return (
    <div className="text-left pb-10">
      <PageHero
        kicker="AI Job Market Research"
        kickerIcon={Sparkles}
        titleLine1="How Artificial Intelligence is"
        titleLine2="Reshaping Tech Employment"
        description="What the World Economic Forum, McKinsey Global Institute and recent Indian job-market reports say about how AI is changing tech work, with a link to every source."
      >
        <button onClick={() => setIsEnrollOpen(true)} className="btn btn-accent">
          <GraduationCap className="w-4 h-4" />
          <span>Upskill for the Next Wave</span>
        </button>
      </PageHero>

      {/* Dynamic Industry Insights (queries Supabase 'insights' table) */}
      <Band>
        <IndustryInsights onCta={() => setIsEnrollOpen(true)} />
      </Band>

      <div aria-hidden="true" className="h-[16svh] sm:h-[22svh]" />

      {/* Lead capture */}
      <Band translucent>
        <LeadCaptureForm />
      </Band>

      <EnrollModal isOpen={isEnrollOpen} onClose={() => setIsEnrollOpen(false)} />
    </div>
  );
};
