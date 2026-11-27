/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - careers the hero headline cycles through ("Become a …")
 * Plain data (no JSX/React) so the build-time prerender script can import it.
 */

/** Careers the headline cycles through ("Become a …"). */
export const HERO_ROLES = [
  'Gen AI Engineer',
  'AI Engineer',
  'ML Engineer',
  'Data Scientist',
  'Data Engineer',
  'Forward Deployed Engineer',
];

/**
 * Homepage hero copy shared by HeroSection and the prerendered HTML
 * (scripts/seo-pages.ts), so both carry the same primary keyword.
 * HERO_KICKER is the visible line above the headline; HERO_H1_LEAD opens the
 * <h1> for screen readers and search engines (it restates the visible kicker,
 * then the visible "Become a <role>" headline follows).
 */
export const HERO_KICKER = ['TOPq Academy', 'AI & Data Science Training, Mysore'] as const;
export const HERO_H1_LEAD = 'TopQ Academy: AI & Data Science Training in Mysore (Mysuru).';
