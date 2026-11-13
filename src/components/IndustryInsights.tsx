/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - IndustryInsights Component
 * AI job-market research laid out as an editorial newsletter page:
 * - Headline, then a three-column row of source statistics in red
 * - "Rise in AI-related jobs" grid of news-clipping cards built from the real
 *   insight text (no screenshots or article links exist for them yet)
 * - Closing statement and call to action
 * Content comes from the Supabase `insights` table when it has rows, otherwise
 * from the static list below. Stats are shown exactly as stored.
 */

import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Reveal, SplitWords } from '../lib/anim';
import { ArrowRight } from 'lucide-react';

interface Insight {
  org: string;
  report: string;
  title: string;
  summary: string;
  stat: string;
}

const INSIGHTS: Insight[] = [
  {
    org: 'World Economic Forum',
    report: 'Future of Jobs Report',
    title: 'AI and the changing balance of work',
    summary: 'Analysis of automated cognitive tasks augmented with high-touch architectural decisions in technical teams.',
    stat: '85M Shifts',
  },
  {
    org: 'Stanford FSI & AI Index',
    report: 'Global AI Survey',
    title: 'New skills: A different way to learn',
    summary: 'How project-based RAG and multi-agent development replace passive textbook memorization for software engineers.',
    stat: '3.4x Demand',
  },
  {
    org: 'Tech Workforce Insights',
    report: 'Engineering Trends',
    title: 'Enterprise restructuring toward AI-native talent',
    summary: 'Why tech giants are aggressive in recruiting engineers skilled in LangGraph, vector search, and local SLMs.',
    stat: '64% Adoption',
  },
  {
    org: 'Global Tech Employment Index',
    report: 'Hiring Barometer',
    title: 'A closer look at AI opportunities',
    summary: 'The surge in demand for AI System Architects, RAG Evaluators, and Agentic Workflow Designers across banking and healthcare.',
    stat: '+140% Postings',
  },
  {
    org: 'McKinsey Global Institute',
    report: 'Economic Impact of AI',
    title: 'Estimated net job creation by sector',
    summary: 'Forecasting 170M+ net new high-skill engineering and domain-specific AI orchestration roles by 2030.',
    stat: '$4.4T Value',
  },
];

/** Sources featured in the statistics row, in display order. */
const FEATURED_ORGS = ['World Economic Forum', 'McKinsey Global Institute', 'Stanford FSI & AI Index'];

/** Split "85M Shifts" into its figure and its label without changing either. */
const splitStat = (stat: string) => {
  const i = stat.indexOf(' ');
  return i === -1 ? { figure: stat, label: '' } : { figure: stat.slice(0, i), label: stat.slice(i + 1) };
};

interface IndustryInsightsProps {
  /** Opens the site's guidance dialog from the closing call to action. */
  onCta?: () => void;
}

export const IndustryInsights: React.FC<IndustryInsightsProps> = ({ onCta }) => {
  const [insights, setInsights] = useState<Insight[]>(INSIGHTS);

  useEffect(() => {
    async function loadInsights() {
      try {
        const { data, error } = await supabase
          .from('insights')
          .select('org, report, title, summary, stat')
          .order('created_at', { ascending: false });

        if (!error && data && data.length > 0) {
          setInsights(data);
        }
      } catch (err) {
        // Fall back gracefully to static items
      }
    }
    loadInsights();
  }, []);

  const featured = FEATURED_ORGS
    .map((org) => insights.find((i) => i.org === org))
    .filter((i): i is Insight => Boolean(i));

  return (
    <section id="ai-impact" className="relative bg-[var(--surface)] text-ink">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-10 py-16 sm:py-24">
        {/* Masthead */}
        <Reveal className="text-center space-y-5">
          <div className="font-mono text-[11px] uppercase tracking-[0.24em] text-ink-muted">
            Market Signals &amp; Research
          </div>
          <h2 className="font-display text-[2.4rem] sm:text-6xl lg:text-[4.25rem] font-extrabold leading-[1.02] tracking-[-0.035em] text-ink text-balance">
            <SplitWords text="Total job losses predicted by top companies because of AI" />
          </h2>
        </Reveal>

        {/* Statistics row */}
        <div className="mt-14 sm:mt-18 grid grid-cols-1 md:grid-cols-3 border-y border-[var(--line-strong)] divide-y md:divide-y-0 md:divide-x divide-[var(--line-strong)]">
          {featured.map((item, i) => {
            const { figure, label } = splitStat(item.stat);
            return (
              <Reveal key={item.org} delay={i * 0.12} y={16} className="flex flex-col items-center text-center px-6 py-10 sm:py-12">
                <div className="flex items-center justify-center h-12 sm:h-14">
                  <span className="font-display text-[1.05rem] sm:text-lg font-extrabold uppercase tracking-[0.12em] text-ink">
                    {item.org}
                  </span>
                </div>
                <div className="mt-6 font-display text-5xl sm:text-6xl font-black leading-none tracking-[-0.03em] text-[var(--red)] tabular-nums">
                  {figure}
                </div>
                {label && (
                  <div className="mt-3 font-mono text-[11px] uppercase tracking-[0.18em] text-ink-muted">
                    {label}
                  </div>
                )}
                <div className="mt-5 text-xs text-ink-faint leading-relaxed max-w-[16rem]">
                  {item.report}
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* News clippings */}
        <Reveal className="mt-20 sm:mt-28 text-center">
          <h3 className="font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-ink">
            Rise in AI-related jobs
          </h3>
        </Reveal>

        <Reveal stagger={0.1} y={28} className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-7">
          {insights.map((item, idx) => (
            <article
              key={`${item.org}-${idx}`}
              className="group flex flex-col border border-ink bg-[var(--surface)] text-left transition-colors duration-300 hover:border-[var(--accent)]"
            >
              {/* Masthead bar, as on a publication page */}
              <div className="flex items-center justify-between gap-3 border-b border-ink px-4 py-3">
                <span className="font-display text-[13px] font-extrabold uppercase tracking-[0.06em] text-ink">
                  {item.org}
                </span>
                <span className="font-display text-[13px] font-bold text-[var(--red)] whitespace-nowrap tabular-nums">
                  {item.stat}
                </span>
              </div>

              {/* Breadcrumb line */}
              <div className="px-4 pt-3 text-[11px] text-ink-muted">
                <span className="text-[var(--red)]">Insights</span>
                <span className="mx-1.5 text-ink-faint">/</span>
                <span>{item.report}</span>
              </div>

              <div className="flex flex-1 flex-col px-4 pb-5 pt-3">
                <h4 className="font-display text-[1.35rem] sm:text-2xl font-extrabold leading-[1.15] tracking-[-0.02em] text-ink">
                  {item.title}
                </h4>
                <p className="mt-4 text-[13px] leading-relaxed text-ink-muted">
                  {item.summary}
                </p>
                <div className="mt-auto pt-5 text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-faint">
                  {item.org}
                </div>
              </div>
            </article>
          ))}
        </Reveal>

        {/* Closing statement */}
        <Reveal className="mt-24 sm:mt-32 text-center space-y-10">
          <p className="font-display text-3xl sm:text-5xl font-extrabold leading-[1.1] tracking-[-0.03em] text-ink max-w-4xl mx-auto text-balance">
            Jobs are moving towards AI enabled people, become AI enabled today.
          </p>
          {onCta && (
            <button onClick={onCta} className="btn btn-primary btn-lg">
              <span>Get Guidance</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </Reveal>
      </div>
    </section>
  );
};

export default IndustryInsights;
