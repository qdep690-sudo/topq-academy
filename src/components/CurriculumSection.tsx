/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - CurriculumSection Component
 * 16-week syllabus as a sticky-rail timeline: a pinned summary column on
 * desktop and expandable module entries along a vertical ascent line.
 */

import React, { useState } from 'react';
import { ChevronDown, Check, Layers, Code, Database, Cpu, ShieldCheck, Rocket } from 'lucide-react';
import { Reveal } from '../lib/anim';

interface ModuleItem {
  id: string;
  number: string;
  title: string;
  duration: string;
  icon: React.ComponentType<{ className?: string }>;
  topics: string[];
  techStack: string[];
}

const MODULES: ModuleItem[] = [
  {
    id: 'm1',
    number: '01',
    title: 'Foundations of Gen AI & Advanced Prompt Engineering',
    duration: '2 Weeks',
    icon: Code,
    topics: [
      'Transformer Architecture & Attention Mechanism Demystified',
      'System Prompts, Few-shot Demonstrations & Chain-of-Thought (CoT)',
      'Structured Outputs: Pydantic & JSON Schema Constraints',
      'API Integration: OpenAI GPT-4o, Claude 3.5 Sonnet & Gemini 2.5',
    ],
    techStack: ['OpenAI API', 'Anthropic Claude', 'Google GenAI', 'Pydantic'],
  },
  {
    id: 'm2',
    number: '02',
    title: 'Enterprise RAG Pipelines & Vector Databases',
    duration: '3 Weeks',
    icon: Database,
    topics: [
      'Chunking Strategies: Recursive, Semantic & Markdown Hierarchy',
      'Vector Embeddings: OpenAI text-embedding-3 & BGE-m3',
      'Vector Stores: Qdrant, Pinecone & Hybrid Sparse-Dense Search',
      'Query Expansion, Hypothetical Document Embeddings (HyDE) & Cross-Encoder Rerankers',
      'Context Window Optimization & Hallucination Mitigation with Citations',
    ],
    techStack: ['Qdrant', 'Pinecone', 'ChromaDB', 'Cohere Rerank', 'LlamaIndex'],
  },
  {
    id: 'm3',
    number: '03',
    title: 'Autonomous Agents & Multi-Agent Workflows',
    duration: '3 Weeks',
    icon: Layers,
    topics: [
      'ReAct Framework: Reasoning, Action, Observation Loops',
      'Function Calling & Dynamic Tool Orchestration',
      'Cyclical State Graphs with LangGraph: Nodes, Edges & Memory Checkpointers',
      'Human-in-the-Loop Interrupts & Resumption Workflows',
      'Hierarchical Multi-Agent Teams: Planner, Researcher, Coder, Critic',
    ],
    techStack: ['LangGraph', 'LangChain', 'CrewAI', 'AutoGen', 'Tavily Search'],
  },
  {
    id: 'm4',
    number: '04',
    title: 'Open-Weight Models, Fine-Tuning & Quantization',
    duration: '2 Weeks',
    icon: Cpu,
    topics: [
      'Open Weights: Llama 3.3, Mistral, Qwen 2.5 & DeepSeek',
      'Parameter-Efficient Fine-Tuning (PEFT) & LoRA / QLoRA',
      'Dataset Preparation, Instruct-Tuning & Tokenizer Alignment',
      'Inference Acceleration with vLLM, TensorRT-LLM & Ollama',
      'Model Quantization: AWQ, GPTQ & GGUF 4-bit precision',
    ],
    techStack: ['PyTorch', 'Hugging Face', 'vLLM', 'Ollama', 'LoRA / PEFT'],
  },
  {
    id: 'm5',
    number: '05',
    title: 'Production LLMOps, Guardrails & Evaluation',
    duration: '2 Weeks',
    icon: ShieldCheck,
    topics: [
      'Observability & Distributed Tracing with LangSmith & Arize Phoenix',
      'Automated Evaluation Frameworks: RAGAS, DeepEval & LLM-as-a-Judge',
      'Semantic Caching (Redis) & Token Budget / Cost Optimization',
      'Security & Guardrails: NeMo Guardrails, Prompt Injection Defense & PII Redaction',
      'CI/CD Testing Pipelines for Prompt Regressions',
    ],
    techStack: ['LangSmith', 'RAGAS', 'NeMo Guardrails', 'Redis', 'Docker'],
  },
  {
    id: 'm6',
    number: '06',
    title: 'Production Capstone Project & Architecture Defense',
    duration: '3 Weeks',
    icon: Rocket,
    topics: [
      'Architecting an Enterprise Multi-Agent Copilot for Real-World Industry Scenarios',
      'Full-Stack Integration with Next.js / React Frontend and Python Backend',
      'Streaming Tokens (SSE) & Real-Time Agent Thought Visualization',
      'Technical Code Review & Architecture Defense with Industry Mentors',
      'Placement Portfolio Preparation & Live Demo Deployment',
    ],
    techStack: ['FastAPI', 'Next.js', 'PostgreSQL', 'LangGraph', 'Cloud Run / AWS'],
  },
];

export const CurriculumSection: React.FC = () => {
  const [expandedModule, setExpandedModule] = useState<string>('m1');

  return (
    <section id="curriculum" className="py-20 sm:py-28 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          {/* Sticky summary rail */}
          <div className="lg:col-span-4">
            <Reveal className="lg:sticky lg:top-28 space-y-5 text-left">
              <div className="eyebrow">Engineered for Mastery</div>
              <h2 className="font-display text-4xl sm:text-5xl font-bold text-ink tracking-tight leading-[1.05]">
                Comprehensive Curriculum Designed for Your{' '}
                <span className="text-aurora">Success</span>
              </h2>
              <p className="text-sm sm:text-base text-ink-muted font-medium leading-relaxed">
                16 intensive weeks combining engineering rigor, architecture
                trade-offs, and shipping real AI software.
              </p>

              {/* Quick index */}
              <div className="hidden lg:block pt-4 space-y-1">
                {MODULES.map((mod) => (
                  <button
                    key={mod.id}
                    onClick={() => setExpandedModule(mod.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left text-xs font-semibold transition-colors cursor-pointer ${
                      expandedModule === mod.id
                        ? 'bg-[var(--accent-soft)] text-ink'
                        : 'text-ink-faint hover:text-ink'
                    }`}
                  >
                    <span className={`font-mono text-[10px] ${expandedModule === mod.id ? 'text-accent' : ''}`}>
                      {mod.number}
                    </span>
                    <span className="truncate">{mod.title}</span>
                  </button>
                ))}
              </div>
            </Reveal>
          </div>

          {/* Timeline of modules */}
          <div className="lg:col-span-8 relative">
            {/* Ascent line */}
            <div
              aria-hidden="true"
              className="absolute left-[1.35rem] sm:left-[1.6rem] top-2 bottom-2 w-px bg-gradient-to-b from-[var(--accent)] via-[var(--line-strong)] to-transparent"
            />

            <div className="space-y-4">
              {MODULES.map((mod, i) => {
                const isExpanded = expandedModule === mod.id;
                const Icon = mod.icon;

                return (
                  <Reveal key={mod.id} y={36} delay={Math.min(i * 0.05, 0.2)}>
                    <div
                      className={`relative pl-14 sm:pl-[4.25rem] transition-all duration-300`}
                    >
                      {/* Node marker */}
                      <div
                        aria-hidden="true"
                        className={`absolute left-0 top-4 w-11 h-11 sm:w-[3.2rem] sm:h-[3.2rem] rounded-2xl flex items-center justify-center font-mono text-xs font-bold transition-all duration-300 ${
                          isExpanded
                            ? 'bg-[var(--brand)] text-[var(--brand-ink)] shadow-[0_8px_24px_-8px_var(--brand)]'
                            : 'surface-card text-ink-faint'
                        }`}
                      >
                        {mod.number}
                      </div>

                      <div
                        className={`surface-card rounded-[1.4rem] overflow-hidden text-left transition-all duration-300 ${
                          isExpanded ? 'border-[var(--accent)] shadow-[0_16px_44px_-18px_var(--brand)]' : 'hover:border-[var(--line-strong)]'
                        }`}
                      >
                        {/* Header row */}
                        <button
                          id={`module-header-${mod.id}`}
                          aria-expanded={isExpanded}
                          aria-controls={`module-content-${mod.id}`}
                          onClick={() => setExpandedModule(isExpanded ? '' : mod.id)}
                          className="w-full p-5 sm:p-6 flex items-center justify-between gap-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer"
                        >
                          <div className="flex items-center gap-4 min-w-0">
                            <div className={`hidden sm:flex w-10 h-10 rounded-xl items-center justify-center shrink-0 transition-colors ${isExpanded ? 'bg-[var(--accent-soft)] text-accent' : 'surface-tint text-ink-faint'}`}>
                              <Icon className="w-4.5 h-4.5" />
                            </div>
                            <div className="min-w-0">
                              <h3 className="font-display text-base sm:text-lg font-bold text-ink leading-snug">
                                {mod.title}
                              </h3>
                              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-ink-faint font-semibold mt-1">
                                <span className="text-accent">{mod.duration}</span>
                                <span aria-hidden="true">·</span>
                                <span>{mod.topics.length} In-Depth Topics</span>
                              </div>
                            </div>
                          </div>

                          <ChevronDown
                            className={`w-4.5 h-4.5 shrink-0 text-ink-faint transition-transform duration-300 ${isExpanded ? 'rotate-180 text-accent' : ''}`}
                          />
                        </button>

                        {/* Expanded content */}
                        {isExpanded && (
                          <div
                            id={`module-content-${mod.id}`}
                            role="region"
                            aria-labelledby={`module-header-${mod.id}`}
                            className="px-5 sm:px-6 pb-6 pt-1 border-t hairline space-y-5 animate-fade-in"
                          >
                            <div className="space-y-2.5 pt-4">
                              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-ink-faint">
                                What You Will Build &amp; Master:
                              </div>
                              <div className="grid grid-cols-1 gap-2">
                                {mod.topics.map((t, idx) => (
                                  <div
                                    key={idx}
                                    className="flex items-start gap-2.5 text-xs sm:text-[0.8125rem] text-ink-muted font-medium"
                                  >
                                    <Check className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                                    <span>{t}</span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            <div>
                              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-ink-faint mb-2">
                                Technologies &amp; Libraries:
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {mod.techStack.map((tech) => (
                                  <span
                                    key={tech}
                                    className="px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold bg-[var(--accent-soft)] text-ink border hairline"
                                  >
                                    {tech}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CurriculumSection;
