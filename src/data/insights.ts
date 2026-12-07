/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TOPq Academy - research figures for the "TOPq Academy Intelligence" section
 * (homepage #ai-impact and /aiimpact).
 * Plain data (no JSX/React) so the build-time prerender script can check it.
 *
 * RULES (27 Nov 2026 audit)
 *  - Every figure names its report and links to it, and its wording says what
 *    the number is (a projection, an estimate, a survey result), never more.
 *  - The build refuses a built-in figure that fails these checks
 *    (scripts/prerender.ts → insightProblems).
 *  - Rows from the Supabase `insights` table are shown only when they are
 *    explicitly approved AND pass the same checks (approvedInsight). Anything
 *    else is dropped silently in production, so an unverified statistic can
 *    never reach the public site. See supabase/insights-approval.sql.
 */

export interface Insight {
  org: string;
  /** Exact report title (and year). */
  report: string;
  title: string;
  /** What the figure measures, including whether it is a projection or estimate. */
  summary: string;
  /** "<figure> <label>", e.g. "78M Projected net new jobs". */
  stat: string;
  /** https link to the report itself. */
  url: string;
  image?: string | null;
}

export const INSIGHTS: Insight[] = [
  {
    org: 'World Economic Forum',
    report: 'Future of Jobs Report 2025',
    title: 'Jobs created and displaced by 2030',
    summary:
      'A global labour-market projection across all sectors, not AI jobs alone: employers surveyed expect 170 million jobs to be created and 92 million displaced worldwide by 2030, a projected net gain of 78 million. AI and big data are among the fastest-growing skills.',
    stat: '78M Projected net new jobs, all sectors',
    url: 'https://www.weforum.org/publications/the-future-of-jobs-report-2025/',
  },
  {
    org: 'McKinsey Global Institute',
    report: 'The economic potential of generative AI (2023)',
    title: 'The value generative AI could add',
    summary:
      'An estimate of potential value, not value already realised: McKinsey estimates generative AI could add $2.6 trillion to $4.4 trillion a year across the 63 use cases it analysed, with about three-quarters of it in sales and marketing, software engineering, customer operations and product R&D.',
    stat: '$4.4T Potential value a year, upper estimate',
    url: 'https://www.mckinsey.com/mgi/our-research/the-economic-potential-of-generative-ai-the-next-productivity-frontier/',
  },
];

/** Shown under the figures on the page. */
export const INSIGHTS_NOTE =
  'These figures are projections and estimates from the reports cited, not observed outcomes or TOPq Academy results.';

/** Sources featured in the statistics row, in display order. */
export const FEATURED_ORGS = ['World Economic Forum', 'McKinsey Global Institute'];

/** "<figure> <label>": a number (optionally with currency/unit) followed by a description. */
const STAT_RE = /^[^\d\s]{0,3}\d+(?:\.\d+)?[A-Za-z%+]{0,3}\s+\S.{2,}$/;
const isHttpsUrl = (v: unknown) => {
  if (typeof v !== 'string') return false;
  try {
    return new URL(v).protocol === 'https:';
  } catch {
    return false;
  }
};
const filled = (v: unknown) => typeof v === 'string' && v.trim().length > 0;

/** Reasons a figure is not fit to publish (empty = OK). */
export function insightProblems(i: Partial<Insight>): string[] {
  const problems: string[] = [];
  for (const k of ['org', 'report', 'title', 'summary', 'stat'] as const) if (!filled(i[k])) problems.push(`missing ${k}`);
  if (filled(i.stat) && !STAT_RE.test(i.stat!.trim())) problems.push(`stat "${i.stat}" is not "<figure> <label>"`);
  if (!isHttpsUrl(i.url)) problems.push('missing https source link');
  return problems;
}

/** A row from the Supabase `insights` table. */
export interface InsightRow {
  org?: string | null;
  report?: string | null;
  title?: string | null;
  summary?: string | null;
  stat?: string | null;
  source_url?: string | null;
  url?: string | null;
  image?: string | null;
  approved?: boolean | null;
  approved_at?: string | null;
}

/**
 * The row as a publishable figure, or null. Requires explicit approval
 * (approved === true with an approval date) plus every content check; a row
 * missing any of it, including rows from before the approval columns existed,
 * is never shown.
 */
export function approvedInsight(row: InsightRow): Insight | null {
  if (row.approved !== true || !filled(row.approved_at)) return null;
  const candidate: Insight = {
    org: (row.org ?? '').trim(),
    report: (row.report ?? '').trim(),
    title: (row.title ?? '').trim(),
    summary: (row.summary ?? '').trim(),
    stat: (row.stat ?? '').trim(),
    url: (row.source_url ?? row.url ?? '').trim(),
    image: row.image ?? null,
  };
  return insightProblems(candidate).length ? null : candidate;
}

/**
 * Figures to show: approved database rows replace the built-in figure for the
 * same organisation; everything else keeps the reviewed built-in list.
 */
export function mergeInsights(rows: InsightRow[]): Insight[] {
  const approved = rows.map(approvedInsight).filter((x): x is Insight => x !== null);
  const byOrg = new Map(INSIGHTS.map((i) => [i.org, i]));
  for (const a of approved) byOrg.set(a.org, a);
  return [...byOrg.values()];
}
