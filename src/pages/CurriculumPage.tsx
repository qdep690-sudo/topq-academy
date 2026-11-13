/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - Dedicated Curriculum Page (/curriculum)
 */

import React, { useState } from 'react';
import { CurriculumSection } from '../components/CurriculumSection';
import { MentorsSection } from '../components/MentorsSection';
import { LeadCaptureForm } from '../components/LeadCaptureForm';
import { EnrollModal } from '../components/EnrollModal';
import { PageHero } from '../components/PageHero';
import { Band } from '../components/Band';
import { BookOpen, GraduationCap } from 'lucide-react';

export const CurriculumPage: React.FC = () => {
  const [isEnrollOpen, setIsEnrollOpen] = useState(false);

  return (
    <div className="text-left pb-10">
      <PageHero
        kicker="16-Week Production Syllabus"
        kickerIcon={BookOpen}
        titleLine1="Comprehensive Engineering"
        titleLine2="Curriculum & Milestones"
        description="Every module centers on deploying live systems. From local quantizations to enterprise RAG and multi-agent coordination, defended before our technical industry panel."
      >
        <button onClick={() => setIsEnrollOpen(true)} className="btn btn-accent">
          <GraduationCap className="w-4 h-4" />
          <span>Enroll for This Syllabus</span>
        </button>
      </PageHero>

      {/* Main 16-Week Modular Curriculum */}
      <Band>
        <CurriculumSection />
      </Band>

      <div aria-hidden="true" className="h-[16vh] sm:h-[22vh]" />

      {/* Faculty & Mentors */}
      <Band>
        <MentorsSection />
      </Band>

      <div aria-hidden="true" className="h-[16vh] sm:h-[22vh]" />

      {/* Application & Enquiry Form */}
      <Band translucent>
        <LeadCaptureForm />
      </Band>

      <EnrollModal
        isOpen={isEnrollOpen}
        onClose={() => setIsEnrollOpen(false)}
        defaultTrack="Gen AI & Multi-Agent Engineering"
      />
    </div>
  );
};
