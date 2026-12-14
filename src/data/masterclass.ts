/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TOPq Academy - Weekend AI Masterclass (/weekend-masterclass)
 * Minimal, conversion-focused data module (no React/JSX so prerender and SEO
 * modules can import it directly).
 */

import { ADDRESS } from './contact.ts';

export const MASTERCLASS_PATH = '/weekend-masterclass';
export const MASTERCLASS_LEAD_SOURCE = 'weekend_masterclass';

export const MASTERCLASS_META = {
  path: MASTERCLASS_PATH,
  shortName: 'Weekend Masterclass',
  seoTitle: 'Weekend AI Masterclass in Mysore | GenAI & Agentic AI | TOPQ',
  seoDescription:
    "Join TOPQ Academy's Weekend AI Masterclass in Mysore. Explore Generative AI and Agentic AI for freshers, working professionals and career switchers.",
  heroLabel: 'TOPQ ACADEMY | WEEKEND AI MASTERCLASS',
  heroHeadlineLine1: 'AI Is No Longer Optional.',
  heroHeadlineLine2: "It's Your Next Career Advantage.",
  heroSubline: 'Generative AI. Agentic AI. Intelligent Automation.',
  heroDescription:
    'A career-focused weekend AI masterclass for freshers and experienced professionals in Mysore.',
  ctaLabel: 'Join the Weekend Masterclass',
  qualificationHeading: 'Is This Masterclass Right for You?',
  qualificationClosing: "Your Experience Level Doesn't Matter. Your Willingness to Learn Does.",
  modalHeading: 'Take Your Next Step Towards AI.',
  modalSubtext:
    'Designed for freshers, experienced professionals and individuals serious about building AI skills.',
  finalHeadline: "Don't Just Watch the AI Revolution. Be Part of It.",
};

export interface MasterclassScheduleConfig {
  upcomingBatchDate: string;
  duration: string;
  sessionTimings: string;
  learningMode: string;
  venue: string;
  registrationFee: string;
  /** Optional ISO 8601 timestamps (e.g. '2027-01-16T10:00:00+05:30') for EducationEvent JSON-LD once confirmed. */
  startDateIso: string;
  endDateIso: string;
  /** Optional numeric INR fee (e.g. '499') once confirmed. */
  feeInr: string;
}

/**
 * Configurable schedule & fee details. Leave unconfirmed items empty ('')—never
 * invent dates, timings, or fees. Once confirmed, `startDateIso` also enables
 * schema.org EducationEvent JSON-LD automatically.
 */
export const MASTERCLASS_SCHEDULE: MasterclassScheduleConfig = {
  upcomingBatchDate: '',
  duration: '',
  sessionTimings: '',
  learningMode: 'Online & Mysore Campus',
  venue: `TOPq Academy, ${ADDRESS}`,
  registrationFee: '',
  startDateIso: '',
  endDateIso: '',
  feeInr: '',
};

export const FOR_YOU_ITEMS: string[] = [
  'You are a fresher looking to start your career in AI.',
  'You are a student preparing for industry opportunities.',
  'You are an experienced professional looking to upskill.',
  'You are an IT or non-IT professional exploring AI.',
  'You are planning to transition into an AI-related career.',
  'You are an entrepreneur looking to leverage AI automation.',
  'You want to understand Generative AI and Agentic AI beyond basic AI tools.',
];

export const NOT_FOR_YOU_ITEMS: string[] = [
  'You expect a guaranteed job after attending one session.',
  'You are attending only to collect a certificate.',
  'You expect to become an AI expert overnight.',
  'You are unwilling to learn and adapt to new technologies.',
  'You expect a complete advanced AI course in a single weekend.',
  'You are not interested in applying AI to real-world problems.',
];

export interface CareerSupportHighlight {
  title: string;
  desc: string;
}

export const CAREER_GUIDANCE_SECTION = {
  eyebrow: 'Career Guidance & Placement Support',
  heading: 'More Than a Session. A Clear Path Forward.',
  intro:
    'Whether you are starting as a fresher in Mysore or upskilling as an experienced engineer, you leave with clarity on skills, projects, and how TOPq Academy supports your transition.',
  highlights: [
    {
      title: '1-on-1 Career Guidance',
      desc: 'Understand which AI role fits your background—GenAI Engineer, AI/ML Engineer, or Data Scientist—and what to learn next.',
    },
    {
      title: 'Live AI & Agentic Demonstrations',
      desc: 'See how LLMs, RAG pipelines, and autonomous AI agents work in production workflows rather than surface-level prompting.',
    },
    {
      title: 'Portfolio & GitHub Direction',
      desc: 'Learn what hiring managers look for in deployed AI repositories, capstone projects, and system design discussions.',
    },
    {
      title: 'Placement Assistance Network',
      desc: 'Explore our Placement Desk: technical mock interviews, resume audits, and referrals across 500+ hiring partner companies.',
    },
  ] as CareerSupportHighlight[],
  links: [
    { href: '/placementdesk', label: 'Explore Placement Desk' },
    { href: '/courses', label: 'Compare 12-Week AI Courses' },
  ],
};
