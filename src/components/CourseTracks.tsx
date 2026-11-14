/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - CourseTracks Component
 * Learning pathways as an editorial numbered index + two flagship
 * track dossiers (one inverted, one light).
 */

import React, { useState } from 'react';
import { Reveal } from '../lib/anim';

interface CourseTracksProps {
  onOpenSyllabus: (trackName: string) => void;
}

type PathwayId = 'genai' | 'mlengineer' | 'datascience';

const PATHWAYS: {
  id: PathwayId;
  index: string;
  name: string;
  desc: string;
}[] = [
  {
    id: 'genai',
    index: '01',
    name: 'GenAI & Agents',
    desc: 'Master real-world Generative AI, autonomous agents with LangGraph, fine-tuning, and enterprise RAG systems with guaranteed placement mentorship.',
  },
  {
    id: 'mlengineer',
    index: '02',
    name: 'AI & ML Engineer',
    desc: 'Train, deploy, and monitor machine learning models end to end, with MLOps pipelines, model serving, and production-grade evaluation.',
  },
  {
    id: 'datascience',
    index: '03',
    name: 'Data Science & Data Engineer',
    desc: 'Build data pipelines and warehouses, then turn them into predictive models and analytics with Python, SQL, Spark, and Airflow.',
  },
];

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
      { label: 'Duration', value: '12–16 Weeks (Mysore & Online)' },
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
      { label: 'Duration', value: '12–16 Weeks (Mysore & Online)' },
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

export const CourseTracks: React.FC<CourseTracksProps> = () => {
  const [selectedPathway, setSelectedPathway] = useState<PathwayId>('genai');

  return (
    <section id="tracks" className="py-20 sm:py-28 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-12 sm:mb-16">
          <div className="lg:col-span-7 space-y-4 text-left">
            <div className="eyebrow">Choose What You Want to Build</div>
            <h2 className="font-display text-4xl sm:text-5xl font-bold text-ink tracking-tight leading-[1.05]">
              Our Learning <span className="text-aurora">Pathways</span>
            </h2>
          </div>
          <p className="lg:col-span-5 text-sm sm:text-base text-ink-muted font-medium leading-relaxed lg:text-right">
            Industry-aligned immersive curricula designed to take you from
            foundational understanding to shipping production architectures.
          </p>
        </Reveal>

        {/* Pathway index rows */}
        <Reveal stagger={0.12} className="border-t hairline mb-16 sm:mb-24">
          {PATHWAYS.map((p) => {
            const isSelected = selectedPathway === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPathway(p.id)}
                aria-pressed={isSelected}
                className={`group w-full grid grid-cols-[auto_1fr_auto] sm:grid-cols-[6rem_1fr_auto] items-center gap-4 sm:gap-8 py-6 sm:py-8 border-b hairline text-left cursor-pointer transition-colors duration-300 relative overflow-hidden ${
                  isSelected ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--accent-soft)]'
                }`}
              >
                {/* Selected indicator bar */}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 top-0 bottom-0 w-[3px] bg-[var(--accent)] transition-transform duration-300 origin-top ${
                    isSelected ? 'scale-y-100' : 'scale-y-0 group-hover:scale-y-100'
                  }`}
                />

                <span className="font-mono text-sm sm:text-base font-semibold text-ink-faint group-hover:text-accent transition-colors pl-4 sm:pl-6">
                  {p.index}
                </span>

                <span className="min-w-0">
                  <span className="block font-display text-xl sm:text-3xl font-bold text-ink group-hover:translate-x-1.5 transition-transform duration-300">
                    {p.name}
                  </span>
                  <span className="block text-xs sm:text-sm text-ink-muted font-medium mt-1.5 max-w-2xl leading-relaxed">
                    {p.desc}
                  </span>
                </span>
              </button>
            );
          })}
        </Reveal>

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
