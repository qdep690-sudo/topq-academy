/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TOPq Academy - About (/about), Contact (/contact), Courses hub (/courses),
 * Fees & Admissions (/admissions, draft) and Trainers (/trainers, draft).
 * Content lives in src/data/sitePages.ts (verified facts only). Drafts are
 * routed on the dev server only, where missing content is flagged.
 */

import React from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  Compass,
  GraduationCap,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Monitor,
  Phone,
  Users,
} from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { Band } from '../components/Band';
import { LeadCaptureForm } from '../components/LeadCaptureForm';
import { RIDGES, TRAILS } from '../components/CourseTracks';
import { Reveal } from '../lib/anim';
import { Link } from '../lib/router';
import { COURSES, coursePath, type Course } from '../data/courses';
import { PATHWAYS } from '../data/pathways';
import { ADDRESS, EMAIL, INSTAGRAM_URL, PHONE_DISPLAY, PHONE_E164, WHATSAPP_URL } from '../data/contact';
import {
  ABOUT,
  ADMISSIONS,
  CONTACT,
  COURSES_HUB,
  TRAINERS,
  TRAINERS_PAGE,
  admissionsProblems,
  trainersProblems,
  type InfoSection,
} from '../data/sitePages';

type OpenGuidance = (trackName?: string) => void;

const Gap: React.FC = () => <div aria-hidden="true" className="h-[16svh] sm:h-[22svh]" />;

const visibleCourses = () => COURSES.filter((c) => c.published || import.meta.env.DEV);

/** Eyebrow + H2 on the left, content on the right (same rhythm as the course pages). */
const Block: React.FC<{ id: string; eyebrow: string; title: string; children: React.ReactNode }> = ({ id, eyebrow, title, children }) => (
  <section id={id} aria-labelledby={`${id}-title`} className="py-8 sm:py-10 border-t hairline first:border-t-0 first:pt-0">
    <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
      <div className="lg:col-span-4 space-y-3">
        <div className="eyebrow">{eyebrow}</div>
        <h2 id={`${id}-title`} className="font-display text-3xl sm:text-4xl font-bold text-ink tracking-tight leading-[1.08]">
          {title}
        </h2>
      </div>
      <div className="lg:col-span-8">{children}</div>
    </Reveal>
  </section>
);

const Prose: React.FC<{ section: InfoSection }> = ({ section }) => (
  <div className="space-y-4 text-sm sm:text-base text-ink-muted font-medium leading-relaxed">
    {section.paragraphs?.map((p) => <p key={p}>{p}</p>)}
    {section.items && (
      <ul className="space-y-3">
        {section.items.map((item) => (
          <li key={item} className="flex gap-3">
            <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    )}
  </div>
);

/** Closing call to action shared by the pages. */
const NextSteps: React.FC<{ onOpenGuidance: OpenGuidance; title?: string; links?: { href: string; label: string }[] }> = ({
  onOpenGuidance,
  title = 'Ready to Start?',
  links = [],
}) => (
  <nav aria-labelledby="next-title" className="pt-10 border-t hairline">
    <h2 id="next-title" className="font-display text-2xl sm:text-3xl font-bold text-ink tracking-tight">
      {title}
    </h2>
    <div className="mt-5 flex flex-wrap gap-3">
      <button type="button" onClick={() => onOpenGuidance()} className="btn btn-accent">
        <GraduationCap className="w-4 h-4" />
        <span>Get Free 1-on-1 Guidance</span>
      </button>
      {links.map((l) => (
        <Link key={l.href} href={l.href} className="btn btn-ghost surface-raised !border-0">
          {l.label} <ArrowRight className="w-4 h-4" />
        </Link>
      ))}
    </div>
  </nav>
);

/** Dev-server notice for unpublished pages. */
const DraftNotice: React.FC<{ file: string; problems: string[] }> = ({ file, problems }) => (
  <div className="mb-8 rounded-2xl border-2 border-dashed border-[var(--accent)] p-5 text-sm text-ink-muted">
    <strong className="text-accent">Draft: not published.</strong> Visible on the dev server only. Add the missing
    information in {file}, then set <code>published: true</code>.
    {problems.length > 0 && <> Still needed: {problems.join(', ')}.</>}
  </div>
);

const Needed: React.FC<{ what: string }> = ({ what }) => (
  <div className="rounded-2xl border-2 border-dashed border-[var(--accent)] p-5 text-sm text-ink-muted">
    <strong className="text-accent">Content needed:</strong> {what} (src/data/sitePages.ts). Visible on the dev server only.
  </div>
);

/* ------------------------------------------------------------------ */
/* About                                                               */
/* ------------------------------------------------------------------ */

const ABOUT_EYEBROWS = ['Our purpose', 'Learning approach', 'Format', 'Career focus', 'Credentials'];

export const AboutPage: React.FC<{ onOpenGuidance: OpenGuidance }> = ({ onOpenGuidance }) => (
  <div className="text-left pb-10">
    <PageHero kicker={ABOUT.kicker} kickerIcon={Compass} titleLine1={ABOUT.titleLine1} titleLine2={ABOUT.titleLine2} tagline={ABOUT.tagline} description={ABOUT.intro}>
      <Link href={COURSES_HUB.path} className="btn btn-accent">
        <GraduationCap className="w-4 h-4" />
        <span>Explore Our Courses</span>
      </Link>
      <Link href={CONTACT.path} className="btn btn-ghost surface-raised !border-0">
        <span>Contact Us</span>
        <ArrowRight className="w-4 h-4" />
      </Link>
    </PageHero>

    <Band>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        {ABOUT.sections.map((s, i) => (
          <Block key={s.heading} id={`about-${i + 1}`} eyebrow={ABOUT_EYEBROWS[i] ?? 'TOPq Academy'} title={s.heading}>
            <Prose section={s} />
          </Block>
        ))}

        <Block id="about-pathways" eyebrow="Pathways" title="What You Can Study">
          <ul className="grid gap-4 sm:grid-cols-3">
            {visibleCourses().map((c) => (
              <li key={c.slug}>
                <Link href={coursePath(c)} className="group surface-card rounded-2xl p-5 h-full flex flex-col gap-2 hover:-translate-y-0.5 transition-transform">
                  <span className="font-display text-lg font-bold text-ink leading-snug group-hover:text-accent transition-colors">{c.shortName}</span>
                  <span className="text-xs font-mono uppercase tracking-[0.14em] text-ink-faint">{c.duration}</span>
                  <span className="mt-auto pt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
                    Course details <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Block>

        <NextSteps
          onOpenGuidance={onOpenGuidance}
          title="See Where TOPq Academy Can Take You"
          links={[
            { href: COURSES_HUB.path, label: 'All courses' },
            { href: '/placementdesk', label: 'Placement Desk' },
            { href: CONTACT.path, label: 'Contact us' },
          ]}
        />
      </div>
    </Band>
  </div>
);

/* ------------------------------------------------------------------ */
/* Contact                                                             */
/* ------------------------------------------------------------------ */

const CONTACT_CARDS = [
  { icon: Phone, label: 'Call us', value: PHONE_DISPLAY, href: `tel:${PHONE_E164}`, external: false },
  { icon: MessageCircle, label: 'WhatsApp', value: PHONE_DISPLAY, href: WHATSAPP_URL, external: true },
  { icon: Mail, label: 'Email', value: EMAIL, href: `mailto:${EMAIL}`, external: false },
  { icon: MapPin, label: 'Campus', value: ADDRESS, href: CONTACT.mapsUrl, external: true, cta: 'Get directions' },
  ...(INSTAGRAM_URL ? [{ icon: Instagram, label: 'Instagram', value: '@topq_academy', href: INSTAGRAM_URL, external: true }] : []),
];

export const ContactPage: React.FC<{ onOpenGuidance: OpenGuidance }> = ({ onOpenGuidance }) => (
  <div className="text-left pb-10">
    <PageHero kicker={CONTACT.kicker} kickerIcon={MapPin} titleLine1={CONTACT.titleLine1} titleLine2={CONTACT.titleLine2} description={CONTACT.intro}>
      <button type="button" onClick={() => onOpenGuidance()} className="btn btn-accent">
        <GraduationCap className="w-4 h-4" />
        <span>Request a Guidance Call</span>
      </button>
      <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="btn btn-ghost surface-raised !border-0">
        <MessageCircle className="w-4 h-4" />
        <span>Chat on WhatsApp</span>
      </a>
    </PageHero>

    <Band>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <Block id="contact-ways" eyebrow="Reach us" title="Contact Details">
          <ul className="grid gap-4 sm:grid-cols-2">
            {CONTACT_CARDS.map(({ icon: Icon, label, value, href, external, ...rest }) => (
              <li key={label}>
                <a
                  href={href}
                  {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="group surface-card rounded-2xl p-5 h-full flex items-start gap-4 hover:-translate-y-0.5 transition-transform"
                >
                  <span className="grid place-items-center w-11 h-11 shrink-0 rounded-xl bg-[var(--accent)]/10 text-accent">
                    <Icon className="w-5 h-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink-faint">{label}</span>
                    <span className="mt-1 block text-sm sm:text-base font-semibold text-ink break-words group-hover:text-accent transition-colors">{value}</span>
                    {'cta' in rest && (
                      <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-accent">
                        {(rest as { cta: string }).cta} <ArrowUpRight className="w-4 h-4" />
                      </span>
                    )}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </Block>

        <Block id="contact-learn" eyebrow="Ways to learn" title="Online or On Campus">
          <ul className="grid gap-4 sm:grid-cols-2">
            <li className="surface-card rounded-2xl p-5">
              <Monitor className="w-5 h-5 text-accent" />
              <h3 className="mt-3 font-display text-lg font-bold text-ink">Live online batches</h3>
              <p className="mt-1 text-sm text-ink-muted leading-relaxed">Join interactive live classes from anywhere.</p>
            </li>
            <li className="surface-card rounded-2xl p-5">
              <Users className="w-5 h-5 text-accent" />
              <h3 className="mt-3 font-display text-lg font-bold text-ink">Mysore campus</h3>
              <p className="mt-1 text-sm text-ink-muted leading-relaxed">In-person batches at our campus in Saraswathipuram, Mysore.</p>
            </li>
          </ul>
          <p className="mt-5 text-sm text-ink-muted">
            Not sure which pathway fits you? <Link href={COURSES_HUB.path} className="font-semibold text-accent hover:underline">Compare all courses</Link>.
          </p>
        </Block>
      </div>
    </Band>

    <Gap />

    {/* Enquiry form (same form and lead table as the course pages) */}
    <Band translucent>
      <LeadCaptureForm />
    </Band>
  </div>
);

/* ------------------------------------------------------------------ */
/* Courses hub                                                         */
/* ------------------------------------------------------------------ */

const pathwayFor = (c: Course) => PATHWAYS.find((p) => p.name === c.pathway);

const HubCard: React.FC<{ course: Course; i: number; onOpenGuidance: OpenGuidance }> = ({ course: c, i, onOpenGuidance }) => {
  const pathway = pathwayFor(c);
  const index = String(i + 1).padStart(2, '0');
  const titleId = `hub-${c.slug}`;
  return (
    <article className="route-card route-card--hub h-full" aria-labelledby={titleId}>
      <span className="route-index" aria-hidden="true">
        {index}
      </span>
      <div className="relative flex flex-col h-full">
        <div className="font-mono text-[10.5px] font-bold uppercase tracking-[0.22em] text-accent">
          Pathway {index}
          {!c.published && <span className="ml-2 text-ink-faint">(draft, dev only)</span>}
        </div>
        <h2 id={titleId} className="mt-2 font-display text-2xl sm:text-[1.7rem] font-black leading-[1.05] tracking-[-0.03em] text-ink">
          <Link href={coursePath(c)} className="hover:text-accent transition-colors">
            {c.shortName}
          </Link>
        </h2>
        <p className="mt-3 text-sm text-ink-muted font-medium leading-relaxed">{pathway?.desc ?? c.seoDescription}</p>

        <dl className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs">
          <div className="inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-accent" />
            <dt className="sr-only">Duration</dt>
            <dd className="font-semibold text-ink">{c.duration}</dd>
          </div>
          <div className="inline-flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-accent" />
            <dt className="sr-only">Learning mode</dt>
            <dd className="font-semibold text-ink">{c.mode}</dd>
          </div>
          {c.curriculum.length > 0 && (
            <div className="inline-flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5 text-accent" />
              <dt className="sr-only">Modules</dt>
              <dd className="font-semibold text-ink">{c.curriculum.length} modules</dd>
            </div>
          )}
        </dl>

        {c.technologies.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Key tools">
            {c.technologies.slice(0, 5).map((t) => (
              <li key={t} className="px-2.5 py-1 rounded-full surface-raised text-[11px] font-semibold text-ink">
                {t}
              </li>
            ))}
          </ul>
        )}

        {c.careers.length > 0 && (
          <p className="mt-4 text-xs text-ink-muted">
            <span className="font-mono uppercase tracking-[0.14em] text-ink-faint">Leads to · </span>
            {c.careers.slice(0, 3).join(' · ')}
          </p>
        )}

        <div className="mt-6 flex flex-wrap gap-2.5">
          <Link href={coursePath(c)} className="btn btn-primary btn-sm">
            <span>View course</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <button type="button" onClick={() => onOpenGuidance(c.pathway)} className="btn btn-ghost btn-sm surface-raised !border-0">
            <span>Get the syllabus</span>
          </button>
        </div>
      </div>
      <svg viewBox="0 0 520 140" preserveAspectRatio="none" className="route-ridge" aria-hidden="true">
        <path d={RIDGES[i % RIDGES.length]} className="route-ridge-fill" />
        <path d={TRAILS[i % TRAILS.length]} className="route-trail" pathLength={1} />
      </svg>
    </article>
  );
};

// Published blog posts (the build checks that every internal link resolves).
const COMPARE_GUIDE = { path: '/blog/ai-engineer-vs-ml-engineer-vs-data-scientist', shortName: 'AI Engineer vs ML Engineer vs Data Scientist' };
const DATA_GUIDE = { path: '/blog/data-science-vs-data-engineering', shortName: 'Data Science vs Data Analytics vs Data Engineering' };

export const CoursesHubPage: React.FC<{ onOpenGuidance: OpenGuidance }> = ({ onOpenGuidance }) => {
  const courses = visibleCourses();
  return (
    <div className="text-left pb-10">
      <PageHero
        kicker={COURSES_HUB.kicker}
        kickerIcon={GraduationCap}
        titleLine1={COURSES_HUB.titleLine1}
        titleLine2={COURSES_HUB.titleLine2}
        description={COURSES_HUB.intro}
      >
        <button type="button" onClick={() => onOpenGuidance()} className="btn btn-accent">
          <GraduationCap className="w-4 h-4" />
          <span>Help Me Choose a Course</span>
        </button>
      </PageHero>

      <Band>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <Reveal stagger={0.1} className="grid gap-5 lg:grid-cols-3">
            {courses.map((c, i) => (
              <HubCard key={c.slug} course={c} i={i} onOpenGuidance={onOpenGuidance} />
            ))}
          </Reveal>

          <section aria-labelledby="hub-choose" className="mt-12 pt-10 border-t hairline">
            <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-4 space-y-3">
                <div className="eyebrow">Choosing a pathway</div>
                <h2 id="hub-choose" className="font-display text-3xl sm:text-4xl font-bold text-ink tracking-tight leading-[1.08]">
                  Which Course Fits You?
                </h2>
              </div>
              <div className="lg:col-span-8 space-y-4 text-sm sm:text-base text-ink-muted font-medium leading-relaxed">
                <ul className="space-y-3">
                  {courses.map((c) => (
                    <li key={c.slug} className="flex gap-3">
                      <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                      <span>
                        <Link href={coursePath(c)} className="font-semibold text-ink hover:text-accent">
                          {c.shortName}
                        </Link>
                        {c.careers.length > 0 && <>: for roles such as {c.careers.slice(0, 2).join(' and ')}.</>}
                      </span>
                    </li>
                  ))}
                </ul>
                <p>
                  All pathways run for 12 weeks, online or at our Mysore campus.
                  {COMPARE_GUIDE && (
                    <>
                      {' '}Read our guides{' '}
                      <Link href={COMPARE_GUIDE.path} className="font-semibold text-accent hover:underline">
                        {COMPARE_GUIDE.shortName}
                      </Link>
                      {DATA_GUIDE && (
                        <>
                          {' '}and{' '}
                          <Link href={DATA_GUIDE.path} className="font-semibold text-accent hover:underline">
                            {DATA_GUIDE.shortName}
                          </Link>
                        </>
                      )}
                      , or ask a mentor for a free 1-on-1 call.
                    </>
                  )}
                </p>
              </div>
            </Reveal>
          </section>

          <div className="mt-10">
            <NextSteps
              onOpenGuidance={onOpenGuidance}
              title="More From TOPq Academy"
              links={[
                { href: '/genai', label: 'Generative AI & Multi-Agent Engineering' },
                { href: '/placementdesk', label: 'Placement Desk' },
                { href: ABOUT.path, label: 'About TOPq Academy' },
              ]}
            />
          </div>
        </div>
      </Band>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Fees & Admissions (draft until the academy supplies the details)    */
/* ------------------------------------------------------------------ */

export const AdmissionsPage: React.FC<{ onOpenGuidance: OpenGuidance }> = ({ onOpenGuidance }) => {
  const problems = admissionsProblems();
  const courseName = (slug: string) => COURSES.find((c) => c.slug === slug)?.shortName ?? slug;
  return (
    <div className="text-left pb-10">
      <PageHero kicker={ADMISSIONS.kicker} kickerIcon={GraduationCap} titleLine1={ADMISSIONS.titleLine1} titleLine2={ADMISSIONS.titleLine2} description={ADMISSIONS.intro} />
      <Band>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          {!ADMISSIONS.published && <DraftNotice file="src/data/sitePages.ts (ADMISSIONS)" problems={problems} />}

          <Block id="adm-steps" eyebrow="How to join" title="Admission Steps">
            {ADMISSIONS.steps.length ? (
              <ol className="space-y-3">
                {ADMISSIONS.steps.map((s, i) => (
                  <li key={s} className="flex gap-3 text-sm sm:text-base text-ink-muted">
                    <span className="font-mono text-accent font-bold">{String(i + 1).padStart(2, '0')}</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <Needed what="the admission steps, in order" />
            )}
          </Block>

          <Block id="adm-format" eyebrow="Format" title="Duration & Learning Modes">
            <Prose section={{ heading: '', items: [`Every pathway runs for ${ADMISSIONS.duration}.`, ...ADMISSIONS.modes] }} />
          </Block>

          <Block id="adm-eligibility" eyebrow="Eligibility" title="Who Can Join">
            {ADMISSIONS.eligibility.length ? <Prose section={{ heading: '', items: ADMISSIONS.eligibility }} /> : <Needed what="eligibility for each pathway" />}
          </Block>

          <Block id="adm-fees" eyebrow="Fees" title="Course Fees">
            {ADMISSIONS.fees.length ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left font-mono text-[11px] uppercase tracking-[0.14em] text-ink-faint">
                      <th className="py-2 pr-4">Course</th>
                      <th className="py-2 pr-4">Fee</th>
                      <th className="py-2">Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ADMISSIONS.fees.map((f) => (
                      <tr key={f.course} className="border-t hairline">
                        <td className="py-3 pr-4 font-semibold text-ink">{courseName(f.course)}</td>
                        <td className="py-3 pr-4 text-ink">{f.fee}</td>
                        <td className="py-3 text-ink-muted">{f.note ?? ''}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <Needed what="the fee for each course (and whether it includes GST)" />
            )}
            <div className="mt-5">
              <Prose section={{ heading: '', items: ADMISSIONS.paymentOptions }} />
            </div>
          </Block>

          <Block id="adm-batches" eyebrow="Batches" title="Upcoming Batches">
            {ADMISSIONS.batches.length ? (
              <ul className="grid gap-3 sm:grid-cols-2">
                {ADMISSIONS.batches.map((b) => (
                  <li key={`${b.course}-${b.mode}-${b.starts}`} className="surface-card rounded-2xl p-5">
                    <div className="font-display font-bold text-ink">{courseName(b.course)}</div>
                    <div className="mt-1 text-sm text-ink-muted">
                      {b.mode} · {b.schedule} · starts {b.starts}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <Needed what="upcoming batch start dates and timings, per course and mode" />
            )}
          </Block>

          <Block id="adm-refund" eyebrow="Policies" title="Refunds & Deferrals">
            {ADMISSIONS.refundPolicy ? <p className="text-sm sm:text-base text-ink-muted">{ADMISSIONS.refundPolicy}</p> : <Needed what="the refund and deferral policy" />}
          </Block>

          <NextSteps onOpenGuidance={onOpenGuidance} links={[{ href: COURSES_HUB.path, label: 'All courses' }, { href: CONTACT.path, label: 'Contact us' }]} />
        </div>
      </Band>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Trainers (draft until real, approved profiles are added)             */
/* ------------------------------------------------------------------ */

export const TrainersPage: React.FC<{ onOpenGuidance: OpenGuidance }> = ({ onOpenGuidance }) => {
  const problems = trainersProblems();
  return (
    <div className="text-left pb-10">
      <PageHero kicker={TRAINERS_PAGE.kicker} kickerIcon={Users} titleLine1={TRAINERS_PAGE.titleLine1} titleLine2={TRAINERS_PAGE.titleLine2} description={TRAINERS_PAGE.intro} />
      <Band>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          {!TRAINERS_PAGE.published && <DraftNotice file="src/data/sitePages.ts (TRAINERS)" problems={problems} />}
          {TRAINERS.length ? (
            <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {TRAINERS.map((t) => (
                <li key={t.name} className="surface-card rounded-2xl p-6 h-full flex flex-col gap-3">
                  {t.photo && <img src={t.photo} alt={t.name} width={96} height={96} loading="lazy" decoding="async" className="w-24 h-24 rounded-2xl object-cover" />}
                  <div>
                    <h2 className="font-display text-xl font-bold text-ink">{t.name}</h2>
                    <p className="text-sm font-semibold text-accent">{t.role}</p>
                  </div>
                  <p className="text-sm text-ink-muted leading-relaxed">{t.bio}</p>
                  <ul className="flex flex-wrap gap-1.5">
                    {t.expertise.map((e) => (
                      <li key={e} className="px-2.5 py-1 rounded-full surface-raised text-[11px] font-semibold text-ink">
                        {e}
                      </li>
                    ))}
                  </ul>
                  {t.profileUrl && (
                    <a href={t.profileUrl} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-accent">
                      Profile <ArrowUpRight className="w-4 h-4" />
                    </a>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <Needed what="approved trainer profiles: name, role, short bio and topics taught (photo and profile link optional)" />
          )}
          <div className="mt-10">
            <NextSteps onOpenGuidance={onOpenGuidance} links={[{ href: COURSES_HUB.path, label: 'All courses' }]} />
          </div>
        </div>
      </Band>
    </div>
  );
};
