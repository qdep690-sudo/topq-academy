/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TOPq Academy - placement claims shown on the site.
 * Plain data (no JSX/React) so the build-time prerender script can import it.
 *
 * HIRING_PARTNER_COUNT: the site used to say "500+" hiring partners (hero
 * card, TOPq Academy Advantage stat, Placement Desk, FAQ) while other material said
 * "50+". Confirmed by the academy on 20 Nov 2026: 500+. Set it to `null`
 * to show count-free copy everywhere instead.
 */

export const HIRING_PARTNER_COUNT: number | null = 500;

/** "50+ " when a verified count is set, otherwise "". */
export const partnerCountPrefix = () => (HIRING_PARTNER_COUNT ? `${HIRING_PARTNER_COUNT}+ ` : '');

/**
 * Links under "The TOPq Academy Advantage" (src/components/TopQAdvantage.tsx, on the
 * homepage and the Placement Desk) and in its prerendered copy: the pages
 * behind that section. The page being viewed is left out.
 */
export const ADVANTAGE_LINKS = [
  { href: '/placementdesk', label: 'How the Placement Desk works' },
  { href: '/about', label: 'About TOPq Academy' },
  { href: '/contact', label: 'Contact us or visit the Mysore campus' },
];

/** Placement Desk hero (src/pages/PlacementDeskPage.tsx and its prerendered copy in scripts/seo-pages.ts). */
export const PLACEMENT_HERO = {
  kicker: 'Career & Placement Assistance',
  titleLine1: 'TOPq Academy Placement Desk &',
  titleLine2: 'Hiring Partner Ecosystem',
  description: `From technical mock rounds with senior architects to direct interview rounds across our ${partnerCountPrefix()}hiring partner network in Bengaluru, Mysore, and remote global hubs.`,
};
