/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - Dedicated Gen AI Tracks Page (/genai & /tracks)
 */

import React, { useState } from 'react';
import { CourseTracks } from '../components/CourseTracks';
import { GenAIArchitecture } from '../components/GenAIArchitecture';
// import { CoreFeatures } from '../components/CoreFeatures';
import { LeadCaptureForm } from '../components/LeadCaptureForm';
import { EnrollModal } from '../components/EnrollModal';
import { PageHero } from '../components/PageHero';
import { Band } from '../components/Band';
import { Sparkles, GraduationCap, ArrowRight } from 'lucide-react';
import { useRouter } from '../lib/router';

export const GenAIPage: React.FC = () => {
  const [isEnrollOpen, setIsEnrollOpen] = useState(false);
  const [selectedTrack, setSelectedTrack] = useState('Gen AI & Multi-Agent Engineering');
  const { navigate } = useRouter();

  const handleOpenEnroll = (track?: string) => {
    if (track) setSelectedTrack(track);
    setIsEnrollOpen(true);
  };

  return (
    <div className="text-left pb-10">
      <PageHero
        kicker="Dedicated Pathways · Online & Mysore Campus"
        kickerIcon={Sparkles}
        titleLine1="Generative AI & Multi-Agent"
        titleLine2="Engineering Cohorts"
        description="Move past basic prompt templates. Master production architectures: LangGraph state machines, Model Context Protocol (MCP), fine-tuning local SLMs, vLLM continuous batching, and zero-trust LLM security."
      >
        <button
          onClick={() => handleOpenEnroll('Gen AI & Multi-Agent Engineering')}
          className="btn btn-accent"
        >
          <GraduationCap className="w-4 h-4" />
          <span>Enroll in 16-Week Cohort</span>
        </button>

        <button
          onClick={() => navigate('/curriculum')}
          className="btn btn-ghost surface-raised !border-0"
        >
          <span>Explore 16-Week Syllabus</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </PageHero>

      {/* Pathways Overview */}
      <Band>
        <CourseTracks onOpenSyllabus={(track) => handleOpenEnroll(track)} />
      </Band>

      <div aria-hidden="true" className="h-[16svh] sm:h-[22svh]" />

      {/* Interactive Neural Architecture Wave + Core Features */}
      <Band>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 sm:pt-24">
          <GenAIArchitecture />
        </div>
        {/* <CoreFeatures /> */}
      </Band>

      <div aria-hidden="true" className="h-[16svh] sm:h-[22svh]" />

      {/* Contact and Lead Logging */}
      <Band translucent>
        <LeadCaptureForm />
      </Band>

      <EnrollModal
        isOpen={isEnrollOpen}
        onClose={() => setIsEnrollOpen(false)}
        defaultTrack={selectedTrack}
      />
    </div>
  );
};
