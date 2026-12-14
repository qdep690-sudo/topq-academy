/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TOPq Academy - About, Contact, Courses hub, Fees & Admissions, Trainers
 * Plain data (no JSX/React) so the build-time prerender script can import it.
 *
 * CONTENT RULES (same as courses.ts / legal.ts)
 *  - Only facts the site already publishes or the academy has confirmed.
 *    The source of each statement is noted beside it.
 *  - No founding year, team size, student counts, accreditation, fees,
 *    discounts, batch dates or trainer details unless the academy supplies them.
 *  - Fees & Admissions and Trainers are drafts (published: false): visible on
 *    the dev server only, with "content needed" boxes, until the academy
 *    supplies the missing information. The build refuses to publish them
 *    while anything required is still empty.
 */

import { ACADEMY_SUMMARY, ADDRESS, ADDRESS_PARTS } from './contact.ts';
import { PATHWAYS_INTRO } from './pathways.ts';
import { partnerCountPrefix } from './placement.ts';

/* ------------------------------------------------------------------ */
/* About                                                               */
/* ------------------------------------------------------------------ */

export interface InfoSection {
  heading: string;
  paragraphs?: string[];
  items?: string[];
}

export const ABOUT = {
  path: '/about',
  shortName: 'About',
  seoTitle: 'About TOPq Academy | AI Training Institute in Mysuru',
  seoDescription:
    'About TOPq Academy in Saraswathipuram, Mysore (Mysuru): mentor-led AI certification courses, capstone projects and career support online and on campus.',
  kicker: 'About TOPq Academy · Mysuru',
  // H1 names the page; the brand tagline sits under it as a supporting line
  titleLine1: 'About',
  titleLine2: 'TOPq Academy',
  tagline: 'Learn. Build. Innovate.',
  /** contact.ts ACADEMY_SUMMARY */
  intro: ACADEMY_SUMMARY,
  sections: [
    {
      heading: 'Why TOPq Academy exists',
      paragraphs: [
        // contact.ts ACADEMY_SUMMARY + pathways.ts PATHWAYS_INTRO
        'TOPq Academy trains people for careers in artificial intelligence and data. Our learning pathways are industry-aligned and practical: they take you from foundational understanding to shipping production architectures.',
        'We focus on three pathways: Generative AI & AI Agents, AI & Machine Learning Engineering, and Data Science & Data Engineering.',
      ],
    },
    {
      heading: 'How you learn',
      items: [
        // courses.ts projects; TopQAdvantage; faqs.ts (capstone)
        'By building: every pathway includes hands-on projects that you build yourself, from the first modules to the capstone.',
        'With mentors: personalised career roadmaps, weekly code reviews and 1-on-1 mentorship with senior AI engineers.',
        'For your portfolio: production-ready GitHub repositories with live cloud endpoints, traces and documentation.',
        'To a finish line: a capstone project you defend before an industry panel.',
      ],
    },
    {
      heading: 'Where and how long',
      items: [
        // courses.ts MODE / DURATION, faqs.ts
        'Live online batches, or in-person batches at our campus in Saraswathipuram, Mysore.',
        'Each pathway runs for 12 weeks (3 months).',
      ],
    },
    {
      heading: 'Built around your career',
      items: [
        // placement.ts / faqs.ts / TopQAdvantage
        `Our Placement Desk runs technical mock interviews, résumé and GitHub reviews, and arranges interview rounds with our ${partnerCountPrefix()}hiring partner network.`,
        'Interview preparation covers technical mock coding sessions, prompt optimisation cases and LangGraph system design whiteboarding.',
      ],
    },
    {
      heading: 'Certificates',
      items: [
        // faqs.ts + Certifications disclaimer + legal.ts (not accredited)
        'Complete and defend your capstone project to receive the TOPq Academy Professional Certificate, issued by TOPq Academy.',
        'We also prepare you for industry certifications, which are awarded by the respective providers (for example cloud providers) through their own exams.',
      ],
    },
  ] as InfoSection[],
};

/* ------------------------------------------------------------------ */
/* Contact                                                             */
/* ------------------------------------------------------------------ */

export const CONTACT = {
  path: '/contact',
  shortName: 'Contact',
  seoTitle: 'Contact TOPq Academy | Saraswathipuram, Mysore (Mysuru)',
  seoDescription:
    'Visit TOPq Academy at 1st Main, Saraswathipuram, Mysore (570009), call or WhatsApp +91 98455 40209, or book a free 1-on-1 AI course counselling session.',
  kicker: 'Contact · Mysore & Online',
  titleLine1: 'Talk to',
  titleLine2: 'TOPq Academy',
  intro:
    'Questions about a pathway, online or campus learning, or placement support? Call, WhatsApp or email us, visit the campus, or request a free 1-on-1 guidance call.',
  /** Google Maps search for the published address (no coordinates are invented). */
  mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`TOPq Academy, ${ADDRESS}`)}`,
};

/* ------------------------------------------------------------------ */
/* Courses hub                                                         */
/* ------------------------------------------------------------------ */

export const COURSES_HUB = {
  path: '/courses',
  shortName: 'Courses',
  seoTitle: 'Job-Oriented AI & Data Science Courses in Mysore | TOPq Academy',
  seoDescription:
    'Compare job-oriented Artificial Intelligence courses in Mysore and online: Generative AI, AI & ML engineering, and Data Science for students & professionals.',
  kicker: 'Learning Pathways · Online & Mysore Campus',
  titleLine1: 'AI & Data Science',
  titleLine2: 'Courses',
  /** pathways.ts */
  intro: PATHWAYS_INTRO,
};

/* ------------------------------------------------------------------ */
/* Fees & Admissions (draft)                                           */
/* ------------------------------------------------------------------ */

export interface FeeRow {
  /** Course slug in courses.ts */
  course: string;
  /** As the academy wants it shown, e.g. "₹XX,XXX (incl. GST)". */
  fee: string;
  note?: string;
}

export interface BatchRow {
  course: string;
  mode: 'Online' | 'Mysore campus';
  /** e.g. "Mon–Fri, 7–9 pm" */
  schedule: string;
  /** e.g. "15 January 2027" */
  starts: string;
}

export const ADMISSIONS = {
  path: '/admissions',
  shortName: 'Fees & Admissions',
  /** Publish only once every required field below is filled in (see admissionsProblems). */
  published: false,
  seoTitle: 'Fees & Admissions | TOPq Academy, Mysore',
  seoDescription:
    'Fees, batch schedules, eligibility and how to join TOPq Academy courses in Generative AI, AI & ML engineering and data science, online or in Mysore.',
  kicker: 'Fees & Admissions',
  titleLine1: 'Fees &',
  titleLine2: 'Admissions',
  intro: 'How to join a TOPq Academy pathway: fees, payment options, batches and the admission steps.',
  /** Confirmed: 12 weeks for all three pathways (courses.ts). */
  duration: '12 weeks (3 months)',
  /** Confirmed: online or campus (courses.ts). */
  modes: ['Live online batches', `In-person batches at our ${ADDRESS_PARTS.locality} campus`],
  /** faqs.ts (confirmed by the academy, 20 Nov 2026). */
  paymentOptions: ['Flexible payment plans, including 0% interest monthly instalments.', 'Corporate sponsorship assistance.'],
  // ---- needed from the academy ----
  /** Admission steps, in order (e.g. enquiry → counselling call → ... → enrolment). */
  steps: [] as string[],
  /** Who can join each pathway (education, prior skills, age). */
  eligibility: [] as string[],
  /** Fee for each published course. */
  fees: [] as FeeRow[],
  /** Upcoming batches. */
  batches: [] as BatchRow[],
  /** Refund / deferral policy summary (and link, if a full policy page is added). */
  refundPolicy: '',
};

/** What still blocks publishing the Fees & Admissions page. */
export function admissionsProblems(): string[] {
  const missing: string[] = [];
  if (!ADMISSIONS.steps.length) missing.push('admission steps');
  if (!ADMISSIONS.eligibility.length) missing.push('eligibility');
  if (!ADMISSIONS.fees.length) missing.push('fees');
  if (!ADMISSIONS.batches.length) missing.push('batch schedules');
  if (!ADMISSIONS.refundPolicy) missing.push('refund policy');
  return missing;
}

/* ------------------------------------------------------------------ */
/* Trainers (draft)                                                    */
/* ------------------------------------------------------------------ */

export interface Trainer {
  name: string;
  /** e.g. "Lead Trainer, Generative AI" */
  role: string;
  /** 2–3 sentences, supplied or approved by the trainer. */
  bio: string;
  /** Topics they teach. */
  expertise: string[];
  /** Pathways (course slugs) they teach on. */
  courses: string[];
  /** Optional: /assets/trainers/<file>.webp with the trainer's permission. */
  photo?: string;
  /** Optional public profile URL (LinkedIn etc.). */
  profileUrl?: string;
}

export const TRAINERS_PAGE = {
  path: '/trainers',
  shortName: 'Trainers',
  /** Publish only once real, approved trainer profiles are added below. */
  published: false,
  seoTitle: 'Trainers & Mentors | TOPq Academy, Mysore',
  seoDescription:
    'Meet the TOPq Academy trainers and mentors who teach Generative AI, AI & ML engineering and data science in Mysore and online.',
  kicker: 'Trainers & Mentors',
  titleLine1: 'Learn From',
  titleLine2: 'Practising Engineers',
  intro: 'The people who teach, review your code and mentor you through your TOPq Academy pathway.',
};

/** Needed from the academy: approved profiles. Leave empty until then. */
export const TRAINERS: Trainer[] = [];

export function trainersProblems(): string[] {
  if (!TRAINERS.length) return ['trainer profiles'];
  const bad = TRAINERS.filter((t) => !t.name || !t.role || !t.bio || !t.expertise.length);
  return bad.length ? [`incomplete profiles: ${bad.map((t) => t.name || '(no name)').join(', ')}`] : [];
}
