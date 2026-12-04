/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - CourseTracks Component
 * "Three routes to the summit": the learning pathways as route cards, each
 * with a mountain profile whose trail draws in as the route arrives.
 * - Desktop (lg+): the routes pin and travel sideways with scroll (reverses
 *   on scroll-up); the oversized route numbers drift for depth.
 * - Smaller screens: stacked cards, trails draw as each scrolls in.
 * - "Get the syllabus" opens the guidance form pre-filled with the pathway.
 * (Two flagship track dossiers are kept below, commented out.)
 */

import React, { useLayoutEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { Reveal, gsap, prefersReducedMotion, whenNear } from '../lib/anim';
import { PATHWAYS, PATHWAYS_INTRO } from '../data/pathways';
import { COURSES, courseLinkText, coursePath } from '../data/courses';
import { Link } from '../lib/router';

/** Course page for a pathway, once that course is published (src/data/courses.ts).
 *  On the dev server (npm run dev) drafts are linked too, so they can be previewed;
 *  same rule as the course route in App.tsx. */
export const publishedCourse = (pathwayName: string) =>
  COURSES.find((x) => x.pathway === pathwayName && (x.published || import.meta.env.DEV));

export const publishedCourseHref = (pathwayName: string) => {
  const c = publishedCourse(pathwayName);
  return c ? coursePath(c) : null;
};

/** Link from a pathway card to its course page, with course-specific anchor text. */
const CourseDetailsLink: React.FC<{ pathwayName: string }> = ({ pathwayName }) => {
  const course = publishedCourse(pathwayName);
  if (!course) return null;
  return (
    <Link
      href={coursePath(course)}
      className="ml-4 text-sm font-semibold text-accent underline-offset-4 hover:underline"
    >
      {courseLinkText(course)}
    </Link>
  );
};

interface CourseTracksProps {
  onOpenSyllabus: (trackName: string) => void;
}

/* Flagship track data, commented out for now
interface FlagshipTrack {
  tags: string[];
  title: string;
  formName: string;
  meta: { label: string; value: string; accent?: boolean }[];
  syllabus: string[];
  inverted: boolean;
}

const FLAGSHIPS: FlagshipTrack[] = [
  {
    tags: ['FOUNDATIONS', 'PROMPTING', 'LLM APIS', 'RAG'],
    title: 'Generative AI & Large Language Models (LLMs)',
    formName: 'Generative AI & LLMs',
    meta: [
      { label: 'Learning Mode', value: 'Project-led' },
      { label: 'Level', value: 'Beginner to Advanced' },
      { label: 'Duration', value: '12 Weeks (Mysore & Online)' },
      { label: 'Enrollment', value: 'Open for Next Cohort', accent: true },
    ],
    syllabus: [
      'Prompt Engineering, Output Structuring & Reasoning Frameworks',
      'OpenAI, Claude 3.5 Sonnet, Gemini & Hugging Face APIs',
      'Embeddings, Vector Databases (ChromaDB / Pinecone) & Semantic Search',
      'Production Retrieval-Augmented Generation (RAG) with Citations',
      'Hallucination Audits, Guardrails & LLM Output Evaluations',
      'Placement assistance & portfolio showcase project',
    ],
    inverted: true,
  },
  {
    tags: ['MULTI-AGENT SYSTEMS', 'LANGGRAPH', 'CREWAI', 'LOOPS'],
    title: 'Autonomous AI Agents & Agentic Workflows',
    formName: 'Autonomous AI Agents & Agentic Workflows',
    meta: [
      { label: 'Learning Mode', value: 'Engineering-led' },
      { label: 'Level', value: 'Intermediate to Advanced' },
      { label: 'Duration', value: '12 Weeks (Mysore & Online)' },
      { label: 'Enrollment', value: 'Open for Next Cohort', accent: true },
    ],
    syllabus: [
      'Agentic Architectures: ReAct Reasoning Loops & Tool Calling',
      'Multi-Agent Orchestration with LangGraph, CrewAI & AutoGen',
      'Local LLM Inference with Ollama & vLLM with Context Caching',
      'Human-in-the-Loop Approval, State Recovery & Fallbacks',
      'LLMOps Tracing, Latency/Cost Optimization & Model Governance',
      'Placement assistance & architecture review capstone',
    ],
    inverted: false,
  },
];
*/

/** Mountain profile for each route card; later routes climb higher. */
export const RIDGES = [
  'M0 120 L60 92 L110 104 L170 64 L230 84 L290 46 L360 70 L420 40 L480 58 L520 50 L520 140 L0 140 Z',
  'M0 120 L50 98 L120 70 L180 82 L240 40 L300 58 L350 28 L410 48 L470 22 L520 34 L520 140 L0 140 Z',
  'M0 116 L70 86 L130 94 L190 50 L250 64 L310 24 L370 40 L420 14 L470 30 L520 8 L520 140 L0 140 Z',
];
export const TRAILS = [
  // switchback trails, each finishing higher than the last
  'M14 132 C120 130 170 122 120 112 S60 98 170 92 S330 90 270 76 S250 62 360 58 S470 56 500 48',
  'M14 132 C110 130 180 120 120 108 S70 88 190 80 S340 74 280 60 S260 44 380 38 S480 34 504 26',
  'M14 132 C110 128 190 116 130 102 S80 80 200 70 S350 60 290 44 S270 26 390 20 S480 14 506 8',
];

const RouteCard: React.FC<{ pathway: (typeof PATHWAYS)[number]; i: number; onSyllabus: () => void }> = ({
  pathway,
  i,
  onSyllabus,
}) => (
  <article className="route-card" aria-labelledby={`route-${pathway.id}`}>
    <span className="route-index" aria-hidden="true">
      {pathway.index}
    </span>
    <div className="relative">
      <div className="font-mono text-[10.5px] font-bold uppercase tracking-[0.22em] text-accent">
        Route {pathway.index} <span className="text-ink-faint">/ 0{PATHWAYS.length}</span>
      </div>
      <h3 id={`route-${pathway.id}`} className="mt-2 font-display text-2xl sm:text-3xl lg:text-[2.1rem] font-black leading-[1] tracking-[-0.035em] text-ink">
        {pathway.name}
      </h3>
      <p className="mt-3 max-w-md text-sm text-ink-muted font-medium leading-relaxed">{pathway.desc}</p>
      <button type="button" onClick={onSyllabus} className="btn btn-primary btn-sm mt-5">
        <span>Get the syllabus</span>
        <ArrowRight className="w-4 h-4" />
      </button>
      <CourseDetailsLink pathwayName={pathway.name} />
    </div>
    <svg viewBox="0 0 520 140" preserveAspectRatio="none" className="route-ridge" aria-hidden="true">
      <path d={RIDGES[i % RIDGES.length]} className="route-ridge-fill" />
      <path d={TRAILS[i % TRAILS.length]} className="route-trail" pathLength={1} />
    </svg>
  </article>
);

export const CourseTracks: React.FC<CourseTracksProps> = ({ onOpenSyllabus }) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pinRef = useRef<HTMLDivElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const pin = pinRef.current;
    const rail = railRef.current;
    if (!pin || !rail || prefersReducedMotion()) return;
    const mm = gsap.matchMedia();

    // Desktop: the routes pin and travel sideways, each trail drawing as it arrives.
    mm.add('(min-width: 1024px)', () => {
      const distance = () => Math.max(0, rail.scrollWidth - pin.clientWidth);
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: pin,
          pin: true,
          start: 'center center',
          end: () => `+=${distance()}`,
          scrub: 0.7,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });
      tl.to(rail, { x: () => -distance(), ease: 'none' }, 0)
        .to('.route-index', { xPercent: 12, ease: 'none' }, 0)
        .fromTo('.route-progress-bar', { scaleX: 1 / PATHWAYS.length }, { scaleX: 1, ease: 'none' }, 0);
      gsap.utils.toArray<SVGPathElement>('.route-trail', rail).forEach((trail, i) => {
        tl.fromTo(trail, { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', duration: 0.42 }, Math.max(0, i * 0.5 - 0.1));
      });
    });

    // Smaller screens: stacked routes, each trail draws as its card scrolls in.
    mm.add('(max-width: 1023px)', () =>
      whenNear(rail, () => {
        gsap.utils.toArray<SVGPathElement>('.route-trail', rail).forEach((trail) => {
          gsap.fromTo(
            trail,
            { strokeDashoffset: 1 },
            { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut', scrollTrigger: { trigger: trail, start: 'top 90%', toggleActions: 'play none none reverse' } }
          );
        });
      })
    );

    return () => mm.revert();
  }, []);

  return (
    <section ref={sectionRef} id="tracks" className="py-10 sm:py-12 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-end mb-6 sm:mb-8">
          <div className="lg:col-span-7 space-y-4 text-left">
            <div className="eyebrow">Choose What You Want to Build</div>
            <h2 className="font-display text-4xl sm:text-5xl font-bold text-ink tracking-tight leading-[1.05]">
              Our Learning <span className="text-aurora">Pathways</span>
            </h2>
          </div>
          <div className="lg:col-span-5 lg:text-right">
            <p className="text-sm sm:text-base text-ink-muted font-medium leading-relaxed">{PATHWAYS_INTRO}</p>
            <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 lg:justify-end text-sm font-semibold">
              <Link href="/courses" className="inline-flex items-center gap-1 text-accent hover:underline">
                Compare all courses <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link href="/blog" className="inline-flex items-center gap-1 text-accent hover:underline">
                Career guides <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </p>
          </div>
        </Reveal>
      </div>

      {/* Three routes to the summit */}
      <div ref={pinRef} className="route-pin">
        <div ref={railRef} className="route-rail" role="list" aria-label="Learning pathways">
          {PATHWAYS.map((p, i) => (
            <div role="listitem" key={p.id} className="route-slot">
              <RouteCard pathway={p} i={i} onSyllabus={() => onOpenSyllabus(p.name)} />
            </div>
          ))}
        </div>
        <div className="route-progress" aria-hidden="true">
          <span className="route-progress-bar" />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/*
        Flagship track dossiers (GenAI & LLMs, Autonomous AI Agents), commented out for now
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {FLAGSHIPS.map((track, ti) => (
            <Reveal
              key={track.title}
              y={48}
              delay={ti * 0.12}
              className="h-full"
            >
              <article
                className={`relative h-full rounded-[1.75rem] p-7 sm:p-9 flex flex-col justify-between overflow-hidden ${
                  track.inverted ? 'panel-invert grain' : 'surface-card'
                }`}
              >
                {track.inverted && (
                  <div
                    aria-hidden="true"
                    className="absolute -top-28 -right-28 w-80 h-80 rounded-full opacity-25 blur-3xl pointer-events-none"
                    style={{ background: 'radial-gradient(circle, var(--accent) 0%, transparent 65%)' }}
                  />
                )}

                <div className="relative space-y-5 text-left">
                  <div className={`flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-[10px] font-semibold tracking-[0.18em] ${track.inverted ? 'text-[var(--accent-2)]' : 'text-accent'}`}>
                    {track.tags.map((tag, i) => (
                      <React.Fragment key={tag}>
                        {i > 0 && <span aria-hidden="true" className="opacity-40">·</span>}
                        <span>{tag}</span>
                      </React.Fragment>
                    ))}
                  </div>

                  <h3 className={`font-display text-2xl sm:text-[1.75rem] font-bold leading-tight ${track.inverted ? '' : 'text-ink'}`}>
                    {track.title}
                  </h3>

                  <div className={`grid grid-cols-2 gap-x-4 gap-y-3.5 py-4 border-y ${track.inverted ? 'border-white/10' : 'hairline'}`}>
                    {track.meta.map((m) => (
                      <div key={m.label}>
                        <span className={`block font-mono text-[9px] uppercase font-semibold tracking-[0.18em] ${track.inverted ? 'opacity-50' : 'text-ink-faint'}`}>
                          {m.label}
                        </span>
                        <span
                          className={`block text-xs sm:text-[0.8125rem] font-semibold mt-1 ${
                            m.accent
                              ? track.inverted ? 'text-[var(--accent-2)]' : 'text-accent'
                              : track.inverted ? 'opacity-90' : 'text-ink'
                          }`}
                        >
                          {m.value}
                        </span>
                      </div>
                    ))}
                  </div>

                  <ul className="space-y-2.5 text-xs sm:text-[0.8125rem] pt-1">
                    {track.syllabus.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check className={`w-4 h-4 shrink-0 mt-0.5 ${track.inverted ? 'text-[var(--accent-2)]' : 'text-accent'}`} />
                        <span className={track.inverted ? 'opacity-85' : 'text-ink-muted'}>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

              </article>
            </Reveal>
          ))}
        </div>
        */}
      </div>
    </section>
  );
};

export default CourseTracks;
