/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TOPq Academy - IndustryInsights Component (#ai-impact)
 * "TOPq Academy Intelligence": the AI job-market research section, laid out as an
 * editorial research publication.
 * - Masthead + oversized editorial introduction
 * - Research statistics as report-style metric blocks with count-up figures
 * - "The signal is clear": the scroll-driven NewsletterFan (unchanged) built
 *   from real articles in Indian publications (see CLIPPINGS), plus a source
 *   ledger linking to each original article
 * Research figures live in src/data/insights.ts (each checked against its
 * source). Rows from the Supabase `insights` table appear only when approved
 * and valid (approvedInsight); anything else is never shown.
 */

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { getSupabase } from '../lib/supabase';
import { Reveal, SplitWords, gsap, prefersReducedMotion } from '../lib/anim';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Link, useRouter } from '../lib/router';
import { NewsletterFan, type NewsletterItem } from './NewsletterFan';
import { FEATURED_ORGS, INSIGHTS, INSIGHTS_NOTE, mergeInsights, type Insight, type InsightRow } from '../data/insights';



/**
 * Newsletter spread: real articles from Indian publications on the rise in
 * AI-related jobs, each shown the way the outlet's own article page presents
 * it. Headline, section, date and link are taken from the published article.
 */
const CLIPPINGS: NewsletterItem[] = [
  {
    site: 'telangana-today',
    org: 'Telangana Today',
    section: ['News', 'India'],
    title: 'India’s AI job postings surge nearly 6x since 2019',
    summary:
      'A Redseer Strategy Consultants report finds AI job listings in India have grown roughly six-fold since 2019.',
    date: '20 May 2026',
    url: 'https://telanganatoday.com/indias-ai-job-postings-surge-nearly-6x-since-2019',
  },
  {
    site: 'free-press-journal',
    org: 'Free Press Journal',
    section: ['Business'],
    title: 'AI-Related Job Postings Increase To 11.7% From 8.2%: Indeed Report',
    summary: '11.7% of Indian job postings mentioned AI in September 2025, up from 8.2% a year earlier.',
    date: '23 Oct 2025',
    url: 'https://www.freepressjournal.in/business/ai-related-job-postings-increase-to-117-from-82-indeed-report',
  },
  {
    site: 'deccan-herald',
    org: 'Deccan Herald',
    section: ['Technology', 'Artificial Intelligence'],
    title: 'Bengaluru leads India in AI deployment talent, accounts for 34% of forward deployed engineers',
    summary: 'Bengaluru holds 34% of India’s forward deployed engineer talent, more than double the next city.',
    url: 'https://www.deccanherald.com/technology/artificial-intelligence/bengaluru-leads-india-in-ai-deployment-talent-accounts-for-34-of-forward-deployed-engineers-4207830',
  },
  {
    site: 'outlook-business',
    org: 'Outlook Business',
    section: ['Corporate'],
    title: 'AI-based Jobs Rise Across Sectors, 71% of White-Collar Employees Using AI: Indeed India MD',
    summary: 'AI-related hiring, still centred in tech, is now spreading into non-tech industries.',
    date: '29 Dec 2025',
    url: 'https://www.outlookbusiness.com/corporate/ai-based-jobs-rise-across-sectors-71-of-white-collar-employees-using-ai-indeed-india-md',
  },
  {
    site: 'storyboard18',
    org: 'Storyboard18',
    section: ['How it Works'],
    title: 'AI roles cross 2.9 lakh in 2025; hiring seen up 32% in 2026',
    summary:
      'Over 2.9 lakh AI-linked roles were posted in 2025, with AI hiring projected to rise about 32% in 2026, per foundit.',
    date: '13 Jan 2026',
    url: 'https://www.storyboard18.com/how-it-works/ai-roles-cross-2-9-lakh-in-2025-hiring-seen-up-32-in-2026-87532.htm',
  },
];


/** Split "85M Shifts" into its figure and its label without changing either. */
const splitStat = (stat: string) => {
  const i = stat.indexOf(' ');
  return i === -1 ? { figure: stat, label: '' } : { figure: stat.slice(0, i), label: stat.slice(i + 1) };
};

/** Split a figure like "$4.4T" into prefix, number and unit so the number can count up. */
const parseFigure = (figure: string) => {
  const m = figure.match(/^([^\d]*)(\d+(?:\.\d+)?)(.*)$/);
  if (!m) return null;
  return { prefix: m[1], value: parseFloat(m[2]), decimals: (m[2].split('.')[1] ?? '').length, unit: m[3] };
};

/** Figure that counts up when it scrolls into view, and back down when scrolled past upwards. */
const MetricFigure: React.FC<{ figure: string }> = ({ figure }) => {
  const numRef = useRef<HTMLSpanElement | null>(null);
  const parsed = parseFigure(figure);

  useLayoutEffect(() => {
    const el = numRef.current;
    if (!el || !parsed || prefersReducedMotion()) return;
    const counter = { v: 0 };
    const render = () => {
      el.textContent = counter.v.toFixed(parsed.decimals);
    };
    render();
    // An IntersectionObserver, not a ScrollTrigger per figure: no forced layout on
    // creation or refresh. Counts up on entering, back down when scrolled past upwards.
    const tween = gsap.to(counter, { v: parsed.value, duration: 1.6, ease: 'power2.out', onUpdate: render, paused: true });
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) tween.play();
        // only a figure that has counted can count back down: reverse() on an unplayed
        // tween leaves it "running" backwards at 0, which kept GSAP's ticker (a 60 Hz
        // frame loop) awake for as long as the page was open
        else if (e.boundingClientRect.top > 0 && tween.progress() > 0) tween.reverse();
      },
      { rootMargin: '0px 0px -10% 0px' }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      tween.kill();
      el.textContent = parsed.value.toFixed(parsed.decimals);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [figure]);

  if (!parsed) return <>{figure}</>;
  return (
    <>
      {parsed.prefix && <span className="text-[var(--brand)]">{parsed.prefix}</span>}
      <span ref={numRef}>{parsed.value.toFixed(parsed.decimals)}</span>
      {parsed.unit && <span className="text-[var(--brand)]">{parsed.unit}</span>}
    </>
  );
};

interface IndustryInsightsProps {
  /** Opens the site's guidance dialog from the closing call to action. */
  onCta?: () => void;
}

export const IndustryInsights: React.FC<IndustryInsightsProps> = ({ onCta }) => {
  const { currentPath } = useRouter();
  const [insights, setInsights] = useState<Insight[]>(INSIGHTS);
  const sectionRef = useRef<HTMLElement | null>(null);

  // The reviewed figures in src/data/insights.ts render straight away; the database
  // is asked for approved rows only once the section is about a screen away, so a
  // homepage visit doesn't load the Supabase SDK and query it up front.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    let cancelled = false;
    async function loadInsights() {
      try {
        // Every row is checked here (approvedInsight): a row is shown only if it is
        // approved, dated and sourced, so rows from before the approval columns
        // existed are never shown. Once supabase/insights-approval.sql is applied
        // the database itself also returns approved rows only. (No server-side
        // `approved` filter: it would fail until that column exists.)
        const { data, error } = await (await getSupabase())
          .from('insights')
          .select('*')
          .order('created_at', { ascending: false });

        if (!cancelled && !error && data && data.length > 0) {
          setInsights(mergeInsights(data as InsightRow[]));
        }
      } catch (err) {
        // Fall back gracefully to static items
      }
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        void loadInsights();
      },
      { rootMargin: '100% 0px' }
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
    };
  }, []);

  const featured = FEATURED_ORGS
    .map((org) => insights.find((i) => i.org === org))
    .filter((i): i is Insight => Boolean(i));

  return (
    <section ref={sectionRef} id="ai-impact" className="relative bg-[var(--surface)] text-ink">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 pt-10 sm:pt-14 pb-16 sm:pb-20">
        {/* ---------- Masthead ---------- */}
        <Reveal
          y={12}
          className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b-2 border-[var(--ink)] pb-3 font-mono text-[10.5px] uppercase tracking-[0.22em]"
        >
          <span className="font-bold text-ink">
            TOPq Academy <span className="text-accent">Intelligence</span>
          </span>
          <span className="text-ink-muted">AI Job Market &amp; Industry Research</span>
        </Reveal>
        <div className="flex flex-wrap justify-between gap-x-6 gap-y-1 pt-2 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-faint">
          <span>Market Signals &amp; Research</span>
          <span>
            {featured.length} research sources · {CLIPPINGS.length} publications
          </span>
        </div>

        {/* ---------- Editorial introduction ---------- */}
        <div className="mt-8 sm:mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end">
          <h2 className="lg:col-span-8 font-display text-[2.1rem] sm:text-5xl lg:text-[3.6rem] font-black leading-[0.98] tracking-[-0.045em] text-ink text-balance">
            <SplitWords text="The future of work is being rewritten." className="block" />
            <SplitWords text="Are you ready?" className="block mt-1" wordClassName={() => 'text-aurora'} delay={0.25} />
          </h2>
          <Reveal delay={0.2} className="lg:col-span-4 border-l-2 border-[var(--brand)] pl-5">
            <p className="text-sm sm:text-base text-ink-muted font-medium leading-relaxed">
              Explore the research, industry signals and emerging opportunities shaping the next generation of AI
              engineering careers.
            </p>
          </Reveal>
        </div>

        {/* ---------- Research statistics ---------- */}
        <div className="mt-8 sm:mt-10 grid grid-cols-1 md:grid-cols-12 border-t-2 border-[var(--ink)]">
          {featured.map((item, i) => {
            const { figure, label } = splitStat(item.stat);
            const lead = i === 0;
            const last = i === featured.length - 1;
            return (
              <Reveal
                key={item.org}
                delay={i * 0.12}
                y={18}
                className={`flex flex-col py-6 sm:py-7 border-[var(--line-strong)] ${last ? '' : 'border-b md:border-b-0'} ${
                  lead
                    ? 'md:col-span-6 md:pr-10'
                    : `${featured.length === 2 ? 'md:col-span-6' : 'md:col-span-3'} md:pl-7 md:border-l ${last ? '' : 'md:pr-7'}`
                }`}
              >
                <div className="flex items-baseline gap-3 font-mono text-[10.5px] uppercase tracking-[0.2em]">
                  <span className="text-accent font-bold">0{i + 1}</span>
                  <span className="font-bold text-ink">{item.org}</span>
                </div>
                <div
                  className={`mt-4 font-display font-black leading-[0.9] tracking-[-0.05em] text-ink tabular-nums whitespace-nowrap ${
                    lead ? 'text-[4rem] sm:text-[5rem] lg:text-[5.75rem]' : 'text-5xl sm:text-[3.5rem] lg:text-[3.75rem]'
                  }`}
                  aria-label={item.stat}
                >
                  <MetricFigure figure={figure} />
                </div>
                {label && (
                  <div className="mt-3 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-accent">
                    {label}
                  </div>
                )}
                <p className={`mt-3 text-[13px] text-ink-muted leading-relaxed ${lead ? 'max-w-md' : ''}`}>{item.summary}</p>
                <div className="mt-auto pt-4 text-[11px] text-ink-faint">
                  Source:{' '}
                  {item.url ? (
                    <a href={item.url} target="_blank" rel="noopener noreferrer" className="italic underline underline-offset-2 hover:text-accent">
                      {item.report}
                    </a>
                  ) : (
                    <span className="italic">{item.report}</span>
                  )}
                  , {item.org}
                </div>
              </Reveal>
            );
          })}
        </div>
        <p className="mt-3 text-[11px] text-ink-faint">{INSIGHTS_NOTE}</p>

        {/* ---------- Industry signals: newsletter fan ---------- */}
        <div className="mt-10 sm:mt-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end border-t border-[var(--line-strong)] pt-8 sm:pt-10">
            <div className="lg:col-span-8">
              <Reveal y={12} className="font-mono text-[10.5px] font-bold uppercase tracking-[0.22em] text-accent">
                Industry Signals / Career Intelligence
              </Reveal>
              <h3 className="mt-4 font-display text-4xl sm:text-5xl lg:text-[4rem] font-black leading-[0.98] tracking-[-0.04em] text-ink text-balance">
                <SplitWords text="The signal is clear." className="block" />
                <SplitWords
                  text="AI is reshaping the global job market."
                  className="block mt-1 text-ink-muted"
                  wordClassName={(w) => (w === 'AI' ? 'text-aurora' : undefined)}
                  delay={0.2}
                />
              </h3>
            </div>
            <Reveal delay={0.15} className="lg:col-span-4 lg:text-right">
              <div className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-ink-muted">
                The Reading Room · {CLIPPINGS.length} Indian news publications
              </div>
              <p className="mt-2 text-sm text-ink-muted leading-relaxed">
                Real headlines on the rise in AI-related jobs. Bring any clipping forward, or open the original article.
              </p>
            </Reveal>
          </div>

          <div className="mt-10 sm:mt-12">
            <NewsletterFan items={CLIPPINGS} />
          </div>

          {/* Source ledger: every clipping's original article */}
          <Reveal
            stagger={0.05}
            y={10}
            className={`mt-10 sm:mt-14 grid grid-cols-2 ${CLIPPINGS.length === 6 ? 'lg:grid-cols-6' : 'lg:grid-cols-5'} border-t border-[var(--line-strong)]`}
          >
            {CLIPPINGS.map((c, i) => (
              <a
                key={c.org}
                href={c.url ?? undefined}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col gap-1 py-4 pr-4 border-b lg:border-b-0 border-[var(--line)]"
              >
                <span className="font-mono text-[10px] text-ink-faint">0{i + 1}</span>
                <span className="flex items-center gap-1 text-sm font-bold text-ink group-hover:text-accent transition-colors">
                  {c.org}
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-50 group-hover:opacity-100 transition-opacity" />
                </span>
                {c.date && <span className="font-mono text-[10.5px] text-ink-faint">{c.date}</span>}
              </a>
            ))}
          </Reveal>
        </div>

        {/* Where to go next: the full research page from the homepage; courses and career guides from it */}
        <nav aria-label="Related pages" className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
          {currentPath === '/aiimpact' ? (
            <>
              <Link href="/courses" className="inline-flex items-center gap-1.5 text-accent hover:underline">
                Compare AI &amp; data courses <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/blog/ai-engineer-vs-ml-engineer-vs-data-scientist" className="inline-flex items-center gap-1.5 text-accent hover:underline">
                Which AI career fits you? <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/blog" className="inline-flex items-center gap-1.5 text-accent hover:underline">
                All career guides <ArrowRight className="w-4 h-4" />
              </Link>
            </>
          ) : (
            <Link href="/aiimpact" className="inline-flex items-center gap-1.5 text-accent hover:underline">
              Read the full AI job market research <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </nav>
      </div>
    </section>
  );
};

export default IndustryInsights;
