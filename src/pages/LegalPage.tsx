/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - legal pages (/privacy-policy, /terms)
 * Content lives in src/data/legal.ts. Unpublished drafts are only reachable on
 * the dev server, where "[TO CONFIRM: ...]" markers are highlighted; in
 * production they are not routed at all.
 */

import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { Band } from '../components/Band';
import { Reveal } from '../lib/anim';
import { REVIEW_MARKER, legalPageProblems, type LegalPage as LegalPageData } from '../data/legal';

const MARKER_RE = /(\[TO CONFIRM:[^\]]*\])/g;

/** Text with any review markers highlighted (they never reach production: the build blocks them). */
const Text: React.FC<{ text: string }> = ({ text }) =>
  text.includes(REVIEW_MARKER) ? (
    <>
      {text.split(MARKER_RE).map((part, i) =>
        part.startsWith(REVIEW_MARKER) ? (
          <mark key={i} className="rounded px-1 bg-[var(--accent)]/15 text-accent font-semibold">
            {part}
          </mark>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        )
      )}
    </>
  ) : (
    <>{text}</>
  );

export const LegalPage: React.FC<{ page: LegalPageData }> = ({ page }) => {
  const problems = page.published ? [] : legalPageProblems(page);

  return (
    <div className="text-left pb-10">
      <PageHero
        kicker={page.lastUpdated ? `Last updated · ${page.lastUpdated}` : 'TopQ Academy · Legal'}
        kickerIcon={ShieldCheck}
        titleLine1={page.titleLine1}
        titleLine2={page.titleLine2}
        description={page.intro}
      />

      <Band>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          {!page.published && (
            <div className="mb-8 rounded-2xl border-2 border-dashed border-[var(--accent)] p-5 text-sm text-ink-muted">
              <strong className="text-accent">Draft for review: not published.</strong> Visible on the dev server only.
              Edit src/data/legal.ts, then set <code>published: true</code>.
              {problems.length > 0 && <> Still open: {problems.join('; ')}.</>}
            </div>
          )}

          {page.sections.map((s, i) => {
            const id = `${page.slug}-${i + 1}`;
            return (
              <section key={s.heading} aria-labelledby={id} className="py-6 border-t hairline first:border-t-0 first:pt-0">
                <Reveal>
                  <h2 id={id} className="font-display text-2xl sm:text-3xl font-bold text-ink tracking-tight leading-[1.1]">
                    {s.heading}
                  </h2>
                  <div className="mt-4 space-y-3 text-sm sm:text-base text-ink-muted font-medium leading-relaxed">
                    {s.items && (
                      <ul className="list-disc pl-5 space-y-2 marker:text-[var(--accent)]">
                        {s.items.map((item) => (
                          <li key={item}>
                            <Text text={item} />
                          </li>
                        ))}
                      </ul>
                    )}
                    {s.paragraphs?.map((p) => (
                      <p key={p}>
                        <Text text={p} />
                      </p>
                    ))}
                  </div>
                </Reveal>
              </section>
            );
          })}
        </div>
      </Band>
    </div>
  );
};

export default LegalPage;
