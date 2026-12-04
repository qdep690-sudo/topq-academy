/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - Course landing page (/courses/<slug>)
 * Content lives in src/data/courses.ts. Draft courses (published: false) are
 * only reachable on the dev server, where empty sections show what is still
 * needed; in production they are not routed at all.
 */

import React, { useState } from 'react';
import { GraduationCap, ArrowRight, Check, Plus } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { Band } from '../components/Band';
import { LeadCaptureForm } from '../components/LeadCaptureForm';
import { EnrollModal } from '../components/EnrollModal';
import { Reveal } from '../lib/anim';
import { Link } from '../lib/router';
import { COURSES, coursePath, type Course } from '../data/courses';
import { blogPath, guidesForCourse } from '../data/blog';
import { useBlogIndex } from '../lib/blogStore';

const Gap: React.FC = () => <div aria-hidden="true" className="h-[16svh] sm:h-[22svh]" />;

/** One titled section; renders a "content needed" box for empty drafts, nothing for empty published pages. */
const Section: React.FC<{
  id: string;
  eyebrow: string;
  title: string;
  empty: boolean;
  draft: boolean;
  children: React.ReactNode;
}> = ({ id, eyebrow, title, empty, draft, children }) => {
  if (empty && !draft) return null;
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="py-8 sm:py-10 border-t hairline first:border-t-0">
      <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
        <div className="lg:col-span-4 space-y-3">
          <div className="eyebrow">{eyebrow}</div>
          <h2 id={`${id}-title`} className="font-display text-3xl sm:text-4xl font-bold text-ink tracking-tight leading-[1.08]">
            {title}
          </h2>
        </div>
        <div className="lg:col-span-8">
          {empty ? (
            <div className="rounded-2xl border-2 border-dashed border-[var(--accent)] p-5 text-sm text-ink-muted">
              <strong className="text-accent">Content needed:</strong> add verified {title.toLowerCase()} in
              src/data/courses.ts. (Visible on the dev server only.)
            </div>
          ) : (
            children
          )}
        </div>
      </Reveal>
    </section>
  );
};

interface CoursePageProps {
  course: Course;
  onOpenGuidance: (trackName?: string) => void;
}

export const CoursePage: React.FC<CoursePageProps> = ({ course, onOpenGuidance }) => {
  const [isEnrollOpen, setIsEnrollOpen] = useState(false);
  const draft = !course.published;
  const others = COURSES.filter((c) => c.slug !== course.slug && (c.published || draft));
  const { summaries } = useBlogIndex();
  const guides = guidesForCourse(course.slug, summaries ?? []);

  return (
    <div className="text-left pb-10">
      <PageHero
        kicker={`Learning Pathway · ${course.mode}`}
        kickerIcon={GraduationCap}
        titleLine1={course.titleLine1}
        titleLine2={course.titleLine2}
        description={course.overview[0] ?? ''}
      >
        <button onClick={() => setIsEnrollOpen(true)} className="btn btn-accent">
          <GraduationCap className="w-4 h-4" />
          <span>Enquire About This Pathway</span>
        </button>
        <button onClick={() => onOpenGuidance(course.pathway)} className="btn btn-ghost surface-raised !border-0">
          <span>Get the syllabus</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </PageHero>

      <Band>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <Section id="overview" eyebrow="Overview" title="Course Overview" empty={course.overview.length === 0} draft={draft}>
            <div className="space-y-4 text-sm sm:text-base text-ink-muted font-medium leading-relaxed">
              {course.overview.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <dl className="mt-6 grid grid-cols-2 gap-4 max-w-md">
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-faint">Learning mode</dt>
                <dd className="mt-1 text-sm font-semibold text-ink">{course.mode}</dd>
              </div>
              {(course.duration || draft) && (
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-faint">Duration</dt>
                  <dd className="mt-1 text-sm font-semibold text-ink">{course.duration || 'Content needed'}</dd>
                </div>
              )}
            </dl>
          </Section>

          <Section id="curriculum" eyebrow="What You Will Learn" title="Curriculum" empty={course.curriculum.length === 0} draft={draft}>
            <ol className="grid gap-4 md:grid-cols-2">
              {course.curriculum.map((m, i) => (
                <li key={m.title} className="surface-card rounded-2xl p-5 h-full">
                  <h3 className="font-display text-base sm:text-lg font-bold text-ink">
                    <span className="text-accent font-mono text-sm mr-2">{String(i + 1).padStart(2, '0')}</span>
                    {m.title}
                  </h3>
                  {m.topics.length > 0 && (
                    <ul className="mt-3 space-y-1.5 text-sm text-ink-muted">
                      {m.topics.map((t) => (
                        <li key={t} className="flex gap-2">
                          <Check className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                          <span>{t}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ol>
          </Section>

          <Section id="technologies" eyebrow="Tools" title="Technologies You Will Use" empty={course.technologies.length === 0} draft={draft}>
            <ul className="flex flex-wrap gap-2.5">
              {course.technologies.map((t) => (
                <li key={t} className="px-4 py-2 rounded-full surface-raised text-sm font-semibold text-ink">
                  {t}
                </li>
              ))}
            </ul>
          </Section>

          <Section id="projects" eyebrow="Hands-On" title="Practical Projects" empty={course.projects.length === 0} draft={draft}>
            <ul className="space-y-3">
              {course.projects.map((p) => (
                <li key={p} className="flex gap-2.5 text-sm sm:text-base text-ink-muted">
                  <Check className="w-4 h-4 text-accent shrink-0 mt-1" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </Section>

          <Section id="careers" eyebrow="Where It Leads" title="Career Opportunities" empty={course.careers.length === 0} draft={draft}>
            <ul className="flex flex-wrap gap-2.5">
              {course.careers.map((c) => (
                <li key={c} className="px-4 py-2 rounded-full surface-raised text-sm font-semibold text-ink">
                  {c}
                </li>
              ))}
            </ul>
          </Section>

          <Section id="course-faq" eyebrow="Good Questions" title="Frequently Asked Questions" empty={course.faqs.length === 0} draft={draft}>
            <div className="border-t hairline">
              {course.faqs.map((f) => (
                <details key={f.q} className="group border-b hairline">
                  <summary className="py-5 flex items-center justify-between gap-5 cursor-pointer list-none text-sm sm:text-base font-bold text-ink hover:text-accent">
                    <h3 className="font-bold">{f.q}</h3>
                    <Plus className="w-4 h-4 shrink-0 transition-transform group-open:rotate-45" />
                  </summary>
                  <p className="pb-5 text-sm text-ink-muted leading-relaxed max-w-2xl">{f.a}</p>
                </details>
              ))}
            </div>
            {draft && course.faqs.length < 3 && (
              <p className="mt-4 text-sm text-accent">Content needed: at least 3 verified FAQs.</p>
            )}
          </Section>

          {/* Supporting guides from the blog (same topic cluster) */}
          {guides.length > 0 && (
            <nav aria-labelledby="guides-title" className="py-8 sm:py-10 border-t hairline">
              <div className="eyebrow">Read before you decide</div>
              <h2 id="guides-title" className="mt-3 font-display text-2xl font-bold text-ink">Guides for This Pathway</h2>
              <ul className="mt-5 grid gap-4 md:grid-cols-2">
                {guides.map((g) => (
                  <li key={g.slug}>
                    <Link href={blogPath(g.slug)} className="group surface-card rounded-2xl p-5 h-full flex flex-col gap-2 hover:-translate-y-0.5 transition-transform">
                      <h3 className="font-display text-lg font-bold text-ink leading-snug group-hover:text-accent transition-colors">{g.title}</h3>
                      <p className="text-sm text-ink-muted leading-relaxed">{g.excerpt}</p>
                      <span className="mt-auto pt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
                        Read the guide <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          {/* Internal links */}
          <nav aria-labelledby="explore-title" className="pt-10 border-t hairline">
            <h2 id="explore-title" className="font-display text-2xl font-bold text-ink">Explore More at TopQ Academy</h2>
            <ul className="mt-4 flex flex-wrap gap-3">
              <li>
                <Link href="/genai" className="btn btn-ghost surface-raised !border-0">
                  Generative AI &amp; Multi-Agent Engineering <ArrowRight className="w-4 h-4" />
                </Link>
              </li>
              {others.map((c) => (
                <li key={c.slug}>
                  <Link href={coursePath(c)} className="btn btn-ghost surface-raised !border-0">
                    {c.shortName} <ArrowRight className="w-4 h-4" />
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/placementdesk" className="btn btn-ghost surface-raised !border-0">
                  Placement Desk <ArrowRight className="w-4 h-4" />
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </Band>

      <Gap />

      {/* Student enquiry */}
      <Band translucent>
        <LeadCaptureForm />
      </Band>

      <EnrollModal isOpen={isEnrollOpen} onClose={() => setIsEnrollOpen(false)} defaultTrack={course.pathway} />
    </div>
  );
};

export default CoursePage;
