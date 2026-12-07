/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TOPq Academy - admissions FAQ shown in TestimonialsFAQ
 * Plain data (no JSX/React) so the build-time prerender script can import it.
 */

import { partnerCountPrefix } from './placement.ts';

export const FAQS = [
  {
    q: 'What are the prerequisites for the Gen AI & Multi-Agent engineering tracks?',
    a: 'Basic programming familiarity (Python or TypeScript) is helpful. For beginners, we provide a 2-week preparatory foundation covering loops, asynchronous programming, and Git before starting the transformer and agentic modules.',
  },
  {
    q: 'Are the batches conducted online or in-person at the Mysore campus?',
    a: 'Both options are available! You can join offline batches at our state-of-the-art campus in Saraswathipuram, Mysore, or join live interactive online batches with dedicated virtual lab assistants.',
  },
  {
    q: 'How does the 100% placement assistance work?',
    a: `Our Placement Desk conducts 1:1 technical mock interviews, resume and GitHub audits, and schedules direct interview rounds with our ${partnerCountPrefix()}hiring partner companies until you successfully receive an offer.`,
  },
  {
    q: 'Will I receive a certificate upon completion?',
    a: 'Yes. Upon successfully defending your Capstone Project before our industry panel, you receive the TOPq Academy Professional Certificate in Generative & Agentic AI, issued by TOPq Academy.',
  },
  {
    q: 'Are no-cost EMI and installment options supported?',
    a: 'Yes, we provide flexible payment plans including 0% interest monthly installments and corporate sponsorship assistance.',
  },
];
