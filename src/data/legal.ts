/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TOPq Academy - legal pages (/privacy-policy, /terms)
 * Plain data (no JSX/React) so the build-time prerender script can import it.
 *
 * Published 20 Nov 2026. Written from what the website actually
 * does today: the enquiry, guidance and enrolment forms, student accounts
 * (Supabase), hosting (Vercel), WhatsApp links and browser local storage.
 * 27 Nov 2026: fonts are now served from our own domain (no Google Fonts).
 * Analytics: the Privacy Policy follows src/data/analytics.ts. With no GA4
 * Measurement ID it says no analytics are used; once an ID and its go-live
 * date are set, it describes Google Analytics and shows that date.
 *
 * Anything the website cannot tell us (legal entity, fees, refunds, retention,
 * grievance contact, governing law...) is written as "[TO CONFIRM: ...]".
 * Those markers are highlighted on the dev server, and the build refuses to
 * publish a page that still contains one or has no `lastUpdated` date.
 *
 * `published: false` keeps a page out of production (404, not in the
 * sitemap, noindex, plain text in the footer). Have the text reviewed, ideally
 * by a legal adviser, replace every marker, set `lastUpdated`, then publish.
 */

import { ADDRESS, EMAIL, PHONE_DISPLAY } from './contact.ts';
import { ANALYTICS_POLICY_DATE, analyticsEnabled } from './analytics.ts';

/** Privacy Policy text revised on 27 Nov 2026 (web fonts now self-hosted). */
const PRIVACY_REVISED = '27 November 2026';
const GA = analyticsEnabled();

export interface LegalSection {
  heading: string;
  paragraphs?: string[];
  items?: string[];
}

export interface LegalPage {
  slug: string;
  path: string;
  published: boolean;
  /** Shown as "Last updated"; required before publishing, e.g. "1 December 2026". */
  lastUpdated: string;
  /** H1, two lines like the other page heroes. */
  titleLine1: string;
  titleLine2: string;
  /** Breadcrumb / footer label. */
  shortName: string;
  seoTitle: string;
  seoDescription: string;
  intro: string;
  sections: LegalSection[];
}

/** Text that still needs the academy's input. */
export const REVIEW_MARKER = '[TO CONFIRM:';

const PROGRAMS =
  'Generative AI & AI Agents, AI & Machine Learning Engineering, and Data Science & Data Engineering';

const CONTACT_SECTION: LegalSection = {
  heading: 'Contact us',
  items: [`TOPq Academy, ${ADDRESS}`, `Email: ${EMAIL}`, `Phone / WhatsApp: ${PHONE_DISPLAY}`],
};

export const LEGAL_PAGES: LegalPage[] = [
  {
    slug: 'privacy-policy',
    path: '/privacy-policy',
    published: true,
    lastUpdated: GA ? ANALYTICS_POLICY_DATE : PRIVACY_REVISED,
    titleLine1: 'Privacy',
    titleLine2: 'Policy',
    shortName: 'Privacy Policy',
    seoTitle: 'Privacy Policy | TOPq Academy Mysore',
    seoDescription:
      'How TOPq Academy in Mysore collects, uses and protects the personal information you share through our enquiry forms, student accounts and website.',
    intro:
      'This Privacy Policy explains what personal information TOPq Academy ("TOPq Academy", "we", "us") collects through topqacademy.com, how we use it, who we share it with and the choices you have.',
    sections: [
      {
        heading: 'Who we are',
        paragraphs: [
          `TOPq Academy provides training in ${PROGRAMS}, online and at our campus at ${ADDRESS}.`,
        ],
      },
      {
        heading: 'Information you give us',
        items: [
          'Enquiry and application forms: your name, email address and mobile number.',
          'Syllabus and 1-on-1 guidance requests: your name, mobile number, email address and the program you are interested in.',
          'Enrolment requests: your name, email address, mobile number, the program you choose and, where asked, your preferred learning mode (online or campus) and experience level.',
          'Student accounts: your name, email address, mobile number and a password. Passwords are handled by our authentication provider and stored in hashed form, so we cannot see them.',
          'Phone, email and WhatsApp: the details and messages you choose to send us when you contact us.',
        ],
      },
      {
        heading: 'Information collected automatically',
        items: [
          GA
            ? 'We use Google Analytics 4 to understand how the website is used: which pages are visited, how visitors arrive (for example from a search engine or a link), the type of device and browser, approximate location (city or region, not your exact address) and actions such as clicking a call, WhatsApp or enquiry button or submitting a form. Google Analytics uses cookies and similar identifiers to do this. We do not send your name, email address or phone number to Google Analytics. We do not use advertising or remarketing cookies.'
            : 'We do not currently use analytics, advertising or tracking cookies on this website.',
          "Your browser's local storage keeps your light or dark theme choice and, if you sign in, your sign-in session and basic profile so that you stay signed in. This information stays on your device until you sign out or clear your browser data.",
          'Our hosting provider processes technical information such as your IP address, browser type and the pages you request, to deliver the website and protect it from abuse.',
          'The fonts on this website are served from our own website, so loading them does not connect your browser to Google Fonts or any other third party.',
        ],
      },
      {
        heading: 'How we use your information',
        items: [
          'To reply to your enquiry and call or message you about the programs you asked about.',
          'To send you the syllabus and arrange counselling or guidance sessions.',
          'To process your enrolment and run your student account and dashboard.',
          'To contact enrolled students about batches, schedules, course work and placement support.',
          'To keep the website secure, fix problems and meet our legal obligations.',
        ],
        paragraphs: [
          'We do not sell your personal information.',
          'If you do not want us to contact you about our programs, tell us at any time by email, phone or WhatsApp and we will stop.',
        ],
      },
      {
        heading: 'Who we share it with',
        items: [
          'Authorised TOPq Academy staff who handle admissions, counselling and student support. Staff may export enquiry records to spreadsheets for follow-up.',
          'Service providers that run the website for us and process data on our behalf: Supabase (database and student accounts) and Vercel (website hosting).',
          ...(GA ? ['Google, which provides Google Analytics and processes website usage information for us.'] : []),
          "WhatsApp (Meta), when you choose to contact us on WhatsApp. That conversation is also covered by WhatsApp's own privacy policy.",
          "Hiring partner companies: as part of placement support, we share enrolled students' résumés, project portfolios and contact details with hiring partners for interview referrals.",
          'Government or law-enforcement authorities, when the law requires it.',
        ],
      },
      {
        heading: 'Where your information is stored',
        paragraphs: [
          'Our service providers may store and process information on servers located outside India.',
        ],
      },
      {
        heading: 'How long we keep it',
        paragraphs: [
          'We keep personal information only for as long as we need it for the purposes described in this policy, or for as long as the law requires.',
        ],
      },
      ...(GA
        ? [
            {
              heading: 'Analytics choices',
              paragraphs: [
                'You can block or delete analytics cookies in your browser settings, or install the Google Analytics opt-out browser add-on, and the website will keep working normally. Google processes analytics data under its own privacy policy, on servers that may be outside India.',
              ],
            },
          ]
        : []),
      {
        heading: 'Your choices and rights',
        paragraphs: [
          `You can ask us to access, correct or delete your personal information, or withdraw consent you have given us, by writing to ${EMAIL}. Applicable Indian law, including the Digital Personal Data Protection Act, 2023, may give you further rights.`,
        ],
      },
      {
        heading: 'Children',
        paragraphs: [
          'If you are under 18, please ask a parent or guardian to contact us on your behalf.',
        ],
      },
      {
        heading: 'Security',
        paragraphs: [
          'This website is served only over encrypted HTTPS connections. No method of transmitting or storing information is completely secure, so we cannot guarantee absolute security.',
        ],
      },
      {
        heading: 'Changes to this policy',
        paragraphs: ['We will post any changes on this page and update the "Last updated" date above.'],
      },
      CONTACT_SECTION,
    ],
  },
  {
    slug: 'terms',
    path: '/terms',
    published: true,
    lastUpdated: '20 November 2026',
    titleLine1: 'Terms &',
    titleLine2: 'Conditions',
    shortName: 'Terms & Conditions',
    seoTitle: 'Terms & Conditions | TOPq Academy Mysore',
    seoDescription:
      'Terms for using topqacademy.com and for enquiries and enrolment in TOPq Academy Mysore and online Generative AI, AI & ML, and Data Science programs.',
    intro:
      'These Terms and Conditions apply to your use of topqacademy.com and to enquiries and enrolment in TOPq Academy programs. By using the website or submitting a form, you agree to them.',
    sections: [
      {
        heading: 'About TOPq Academy',
        paragraphs: [
          `TOPq Academy provides training in ${PROGRAMS}, online and at our campus at ${ADDRESS}.`,
        ],
      },
      {
        heading: 'Programs and website information',
        paragraphs: [
          `We offer three 12-week (3-month) programs: ${PROGRAMS}, taught online and at our Mysore campus.`,
          'We update curricula, tools and schedules as the industry changes, so a program may differ from its description on this website. The details shared with you at admission apply to your enrolment.',
        ],
      },
      {
        heading: 'Enquiries and enrolment',
        paragraphs: [
          'Submitting an enquiry, guidance or enrolment form does not by itself reserve a seat or create a contract.',
          'Your enrolment is confirmed once our admissions team confirms your seat with you.',
        ],
      },
      {
        heading: 'Fees, payments, refunds and deferrals',
        paragraphs: [
          'Program fees and payment options are shared with you during counselling.',
          'Payment terms, including instalment options, and any refund or deferral terms are explained to you before you enrol and apply to your enrolment.',
        ],
      },
      {
        heading: 'Placement and career support',
        paragraphs: [
          'Our Placement Desk provides career support such as mock interviews, résumé and GitHub reviews, and interview referrals to hiring partner companies. Hiring decisions are made by employers.',
        ],
      },
      {
        heading: 'Certificates',
        paragraphs: [
          'Students who complete their program, including presenting and defending a capstone project before our industry panel, receive a certificate issued by TOPq Academy.',
          'Third-party certifications shown on this website, such as cloud provider certifications, are awarded by those providers through their own exams.',
        ],
      },
      {
        heading: 'Student accounts',
        paragraphs: [
          'Give accurate details when you register, keep your password confidential and tell us promptly if you think your account has been misused. We may suspend accounts that are used to misuse the website or our services.',
        ],
      },
      {
        heading: 'Acceptable use',
        items: [
          'Do not try to gain unauthorised access to the website, student accounts or our systems, or disrupt the website.',
          "Do not submit false information or another person's details without their permission.",
          'Do not copy, resell or publicly share course materials without our written permission.',
        ],
      },
      {
        heading: 'Intellectual property',
        paragraphs: [
          'The website content, the TOPq Academy name and logo, and our course materials belong to TOPq Academy or its licensors. Other company names, logos and trademarks shown on this website belong to their respective owners.',
        ],
      },
      {
        heading: 'Third-party links',
        paragraphs: [
          'The website links to services we do not control, such as WhatsApp, Instagram and Google Maps. Their own terms and privacy policies apply when you use them.',
        ],
      },
      {
        heading: 'Website information and liability',
        paragraphs: [
          'We work to keep the information on this website accurate and current, but it is provided for general information. Salary figures and industry research shown on the website are indicative and are not a promise of any particular outcome.',
        ],
      },
      {
        heading: 'Governing law',
        paragraphs: [
          'These terms are governed by the laws of India.',
        ],
      },
      {
        heading: 'Changes to these terms',
        paragraphs: ['We will post any changes on this page and update the "Last updated" date above.'],
      },
      CONTACT_SECTION,
    ],
  },
];

/** Every string on a legal page, for the publish check. */
const pageText = (p: LegalPage) =>
  [p.intro, ...p.sections.flatMap((s) => [s.heading, ...(s.paragraphs ?? []), ...(s.items ?? [])])].join('\n');

/** Reasons a legal page may not be published yet (empty = ready). */
export function legalPageProblems(p: LegalPage): string[] {
  const problems: string[] = [];
  if (!p.lastUpdated) problems.push('lastUpdated is empty');
  else if (!legalLastModified(p)) problems.push(`lastUpdated "${p.lastUpdated}" is not a date like "1 December 2026"`);
  const open = pageText(p).split(REVIEW_MARKER).length - 1;
  if (open) problems.push(`${open} "${REVIEW_MARKER} ...]" marker(s) still in the text`);
  return problems;
}

export const findLegalPage = (path: string) => LEGAL_PAGES.find((p) => p.path === path);

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

/** `lastUpdated` ("20 November 2026") as an ISO date for the sitemap, or undefined if it isn't one. */
export function legalLastModified(p: LegalPage): string | undefined {
  const m = /^(\d{1,2}) ([A-Za-z]+) (\d{4})$/.exec(p.lastUpdated.trim());
  const month = m ? MONTHS.indexOf(m[2].toLowerCase()) + 1 : 0;
  const day = m ? Number(m[1]) : 0;
  if (!m || !month || day < 1 || day > 31) return undefined;
  return `${m[3]}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}
