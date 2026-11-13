/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - GenAIArchitecture Component
 * Live multi-agent pipeline illustration + Gen AI engineering pillars:
 * - SVG agent graph (query → planner → retriever / tools / SLM → critic → answer)
 *   with a critic→planner reflection loop
 * - Tracks draw in on scroll; data packets stream along the active route
 * - Selecting a pillar re-draws its route; clicking a graph node selects its pillar
 * - Separate horizontal (desktop) and vertical (mobile) graph layouts
 * - Reduced-motion: static graph, no packets
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Database,
  Cpu,
  ShieldCheck,
  Zap,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  Layers,
} from 'lucide-react';
import { Reveal } from '../lib/anim';

/* ------------------------------------------------------------------ */
/* Pillar content                                                      */
/* ------------------------------------------------------------------ */

interface GenAIPillar {
  id: string;
  title: string;
  tagline: string;
  icon: React.ElementType;
  metrics: string;
  stack: string[];
  topics: string[];
  prodProject: string;
}

const GEN_AI_PILLARS: GenAIPillar[] = [
  {
    id: 'multi-agent',
    title: 'Autonomous Multi-Agent Swarms',
    tagline: 'Orchestrate collaborative AI agent swarms with deterministic state and memory.',
    icon: Bot,
    metrics: '< 850ms Swarm Consensus',
    stack: ['LangGraph', 'AutoGen 0.4', 'CrewAI', 'Anthropic MCP', 'FastAPI'],
    topics: [
      'Directed Acyclic State Graphs & Memory Checkpointers',
      'Dynamic Tool Calling with Pydantic JSON Schema',
      'Human-in-the-Loop Approval & Escalation Gates',
      'Multi-Agent Debate & Self-Reflective Loops',
    ],
    prodProject: 'Production Autonomous Financial Analyst Swarm auditing 10-K SEC filings.',
  },
  {
    id: 'production-rag',
    title: 'Enterprise Hybrid RAG & Vector DB',
    tagline: 'Sub-120ms semantic search over millions of high-dimensional multi-modal documents.',
    icon: Database,
    metrics: '98.6% Rerank Precision',
    stack: ['Qdrant HNSW', 'Milvus 2.4', 'Cohere Rerank 3', 'BGE-M3', 'Unstructured.io'],
    topics: [
      'Dense (BGE-M3) + BM25 Sparse Hybrid Vector Fusion (RRF)',
      'Parent-Child Document Chunking & Window Retrieval',
      'Cross-Encoder Contextual Reranking Pipelines',
      'Contextual Compression & Hallucination Elimination',
    ],
    prodProject: 'Zero-Hallucination Enterprise Legal Research Engine indexing 1.5M PDF pages.',
  },
  {
    id: 'fine-tuning',
    title: 'SLM Fine-Tuning, PEFT & vLLM',
    tagline: 'Adapt open weights to proprietary domain tasks with ultra-efficient GPU quantization.',
    icon: Cpu,
    metrics: '148 tokens/sec on Single GPU',
    stack: ['PyTorch 2.4', 'PEFT LoRA / QLoRA', 'Hugging Face TGI', 'AWQ 4-Bit', 'vLLM'],
    topics: [
      'Rank-Stabilized LoRA & QLoRA Adapter Training',
      'Continuous Batching & PagedAttention with vLLM',
      'Instruction Dataset Synthesis & Clean Deduplication',
      'Post-Training 4-Bit AWQ & GPTQ Model Quantization',
    ],
    prodProject: 'Domain-adapted Llama-3.3 8B SLM with 40% memory reduction & custom tool syntax.',
  },
  {
    id: 'llmops-eval',
    title: 'LLMOps, Guardrails & Evaluation',
    tagline: 'Continuous regression testing, output validation, and zero-trust security firewalls.',
    icon: ShieldCheck,
    metrics: '100% Schema Validation Guarantee',
    stack: ['LangSmith', 'NeMo Guardrails', 'Ragas Framework', 'DeepEval', 'OpenTelemetry'],
    topics: [
      'Distributed Token Latency & Cost Telemetry Tracing',
      'Prompt Injection & Jailbreak Defense Firewalls',
      'Automated LLM-as-a-Judge Continuous Test Harness',
      'Semantic Caching for 60%+ Cloud API Cost Savings',
    ],
    prodProject: 'Enterprise Banking Gateway with real-time PII redaction and fail-safe fallback routing.',
  },
];

/* ------------------------------------------------------------------ */
/* Agent graph model                                                   */
/* ------------------------------------------------------------------ */

type NodeId = 'query' | 'planner' | 'rag' | 'tools' | 'slm' | 'critic' | 'output';
type EdgeId = 'q-p' | 'p-r' | 'p-t' | 'p-s' | 'r-c' | 't-c' | 's-c' | 'c-o' | 'loop';

interface GraphNode {
  label: string;
  sub: string;
  pillar: string | null;
}

// Sub-labels are technologies taken from the pillar stacks above
const NODES: Record<NodeId, GraphNode> = {
  query: { label: 'Learner Query', sub: 'Input', pillar: null },
  planner: { label: 'Planner Agent', sub: 'LangGraph', pillar: 'multi-agent' },
  rag: { label: 'Retriever', sub: 'Qdrant HNSW', pillar: 'production-rag' },
  tools: { label: 'Tool Executor', sub: 'Anthropic MCP', pillar: 'multi-agent' },
  slm: { label: 'Domain SLM', sub: 'vLLM', pillar: 'fine-tuning' },
  critic: { label: 'Critic & Guardrails', sub: 'NeMo Guardrails', pillar: 'llmops-eval' },
  output: { label: 'Verified Answer', sub: 'LangSmith', pillar: 'llmops-eval' },
};

const EDGES: { id: EdgeId; from: NodeId; to: NodeId; stage: number }[] = [
  { id: 'q-p', from: 'query', to: 'planner', stage: 0 },
  { id: 'p-r', from: 'planner', to: 'rag', stage: 1 },
  { id: 'p-t', from: 'planner', to: 'tools', stage: 1 },
  { id: 'p-s', from: 'planner', to: 'slm', stage: 1 },
  { id: 'r-c', from: 'rag', to: 'critic', stage: 2 },
  { id: 't-c', from: 'tools', to: 'critic', stage: 2 },
  { id: 's-c', from: 'slm', to: 'critic', stage: 2 },
  { id: 'c-o', from: 'critic', to: 'output', stage: 3 },
  { id: 'loop', from: 'critic', to: 'planner', stage: 3 },
];

const ROUTES: Record<string, { edges: EdgeId[]; focus: NodeId[] }> = {
  'multi-agent': { edges: ['q-p', 'p-r', 'p-t', 'r-c', 't-c', 'c-o', 'loop'], focus: ['planner', 'tools', 'critic'] },
  'production-rag': { edges: ['q-p', 'p-r', 'r-c', 'c-o'], focus: ['rag'] },
  'fine-tuning': { edges: ['q-p', 'p-s', 's-c', 'c-o'], focus: ['slm'] },
  'llmops-eval': { edges: ['q-p', 'p-r', 'p-t', 'p-s', 'r-c', 't-c', 's-c', 'c-o'], focus: ['critic', 'output'] },
};

interface Layout {
  viewBox: string;
  pos: Record<NodeId, [number, number]>;
  size: Record<NodeId, [number, number]>;
  orientation: 'h' | 'v';
  font: number;
}

const H_LAYOUT: Layout = {
  viewBox: '0 0 1000 375',
  orientation: 'h',
  font: 15,
  pos: {
    query: [85, 180],
    planner: [300, 180],
    rag: [530, 64],
    tools: [530, 180],
    slm: [530, 296],
    critic: [760, 180],
    output: [930, 180],
  },
  size: {
    query: [130, 58],
    planner: [150, 62],
    rag: [150, 58],
    tools: [150, 58],
    slm: [150, 58],
    critic: [160, 62],
    output: [120, 58],
  },
};

const V_LAYOUT: Layout = {
  // Extra right margin holds the reflection loop and its label
  viewBox: '-24 0 424 640',
  orientation: 'v',
  font: 12.5,
  pos: {
    query: [180, 46],
    planner: [180, 168],
    rag: [62, 320],
    tools: [180, 320],
    slm: [298, 320],
    critic: [180, 472],
    output: [180, 594],
  },
  size: {
    query: [150, 54],
    planner: [170, 58],
    rag: [108, 62],
    tools: [108, 62],
    slm: [108, 62],
    critic: [190, 58],
    output: [170, 54],
  },
};

const edgePath = (layout: Layout, from: NodeId, to: NodeId, loop: boolean): string => {
  const [x1, y1] = layout.pos[from];
  const [x2, y2] = layout.pos[to];
  const [w1, h1] = layout.size[from];
  const [w2, h2] = layout.size[to];

  if (layout.orientation === 'h') {
    if (loop) {
      // Critic → planner reflection loop arcing beneath the graph
      const sx = x1;
      const sy = y1 + h1 / 2;
      const ex = x2;
      const ey = y2 + h2 / 2;
      return `M ${sx} ${sy} C ${sx} ${sy + 170}, ${ex} ${ey + 170}, ${ex} ${ey}`;
    }
    const sx = x1 + w1 / 2;
    const ex = x2 - w2 / 2;
    const mx = (sx + ex) / 2;
    return `M ${sx} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${ex} ${y2}`;
  }

  if (loop) {
    // Reflection loop arcing up the right-hand margin
    const sx = x1 + w1 / 2;
    const ex = x2 + w2 / 2;
    return `M ${sx} ${y1} C ${sx + 150} ${y1}, ${ex + 150} ${y2}, ${ex} ${y2}`;
  }
  const sy = y1 + h1 / 2;
  const ey = y2 - h2 / 2;
  const my = (sy + ey) / 2;
  return `M ${x1} ${sy} C ${x1} ${my}, ${x2} ${my}, ${x2} ${ey}`;
};

/* ------------------------------------------------------------------ */
/* Graph renderer                                                      */
/* ------------------------------------------------------------------ */

interface AgentGraphProps {
  layout: Layout;
  activePillarId: string;
  onSelect: (pillarId: string) => void;
  animate: boolean;
  className?: string;
}

const AgentGraph: React.FC<AgentGraphProps> = ({ layout, activePillarId, onSelect, animate, className }) => {
  const route = ROUTES[activePillarId] ?? ROUTES['multi-agent'];
  const hot = new Set(route.edges);
  const focus = new Set(route.focus);
  const routeNodes = new Set<NodeId>();
  EDGES.forEach((e) => {
    if (hot.has(e.id)) {
      routeNodes.add(e.from);
      routeNodes.add(e.to);
    }
  });

  return (
    <svg viewBox={layout.viewBox} className={className} role="img" aria-label="Multi-agent Gen AI pipeline: learner query, planner agent, retriever, tool executor and domain SLM workers, critic and guardrails, verified answer.">
      <defs>
        <filter id={`packet-glow-${layout.orientation}`} x="-200%" y="-200%" width="500%" height="500%">
          <feGaussianBlur stdDeviation="3.2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <linearGradient id={`hot-grad-${layout.orientation}`} x1="0" y1="0" x2={layout.orientation === 'h' ? '1' : '0'} y2={layout.orientation === 'h' ? '0' : '1'}>
          <stop offset="0%" stopColor="#FF6A13" />
          <stop offset="100%" stopColor="#FFB547" />
        </linearGradient>
      </defs>

      {/* Base tracks (draw in on scroll) */}
      {EDGES.map((e) => (
        <path
          key={`track-${e.id}`}
          d={edgePath(layout, e.from, e.to, e.id === 'loop')}
          className="flow-track"
          style={{ animationDelay: `${0.15 + e.stage * 0.22}s` }}
          pathLength={1}
          fill="none"
          strokeWidth={e.id === 'loop' ? 1.2 : 1.5}
        />
      ))}

      {/* Active route (re-draws whenever the pillar changes) */}
      <g key={`hot-${activePillarId}`}>
        {EDGES.filter((e) => hot.has(e.id)).map((e) => (
          <path
            key={`hot-${e.id}`}
            d={edgePath(layout, e.from, e.to, e.id === 'loop')}
            className="flow-hot"
            style={{ animationDelay: `${e.stage * 0.18}s` }}
            pathLength={1}
            fill="none"
            stroke={`url(#hot-grad-${layout.orientation})`}
            strokeWidth={e.id === 'loop' ? 1.6 : 2.4}
            strokeLinecap="round"
          />
        ))}

        {/* Streaming data packets */}
        {animate &&
          EDGES.filter((e) => hot.has(e.id)).map((e) => {
            const d = edgePath(layout, e.from, e.to, e.id === 'loop');
            const dur = e.id === 'loop' ? 3.2 : 2;
            const begin = `${0.9 + e.stage * 0.5}s`;
            return (
              <g key={`pk-${e.id}`} filter={`url(#packet-glow-${layout.orientation})`}>
                <circle r={e.id === 'loop' ? 3 : 4.2} fill="#FF6A13" opacity="0">
                  <animateMotion dur={`${dur}s`} begin={begin} repeatCount="indefinite" path={d} />
                  <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.85;1" dur={`${dur}s`} begin={begin} repeatCount="indefinite" />
                </circle>
                {e.id !== 'loop' && (
                  <circle r="2.4" fill="#FFC24B" opacity="0">
                    <animateMotion dur={`${dur}s`} begin={`${0.9 + e.stage * 0.5 + dur / 2}s`} repeatCount="indefinite" path={d} />
                    <animate attributeName="opacity" values="0;0.9;0.9;0" keyTimes="0;0.1;0.85;1" dur={`${dur}s`} begin={`${0.9 + e.stage * 0.5 + dur / 2}s`} repeatCount="indefinite" />
                  </circle>
                )}
              </g>
            );
          })}
      </g>

      {/* Reflection loop label */}
      {(() => {
        const [cx, cy] = layout.pos.critic;
        const [px, py] = layout.pos.planner;
        // Horizontal: below the loop's lowest point; vertical: outside its right-most point
        const lx = layout.orientation === 'h' ? (cx + px) / 2 : 393;
        const ly = layout.orientation === 'h' ? cy + layout.size.critic[1] / 2 + 151 : (cy + py) / 2;
        return (
          <text
            x={lx}
            y={ly}
            textAnchor="middle"
            className="flow-caption"
            fontSize={layout.font * 0.72}
            transform={layout.orientation === 'v' ? `rotate(90 ${lx} ${ly})` : undefined}
          >
            SELF-REFLECTION LOOP
          </text>
        );
      })()}

      {/* Nodes */}
      {(Object.keys(NODES) as NodeId[]).map((id) => {
        const node = NODES[id];
        const [x, y] = layout.pos[id];
        const [w, h] = layout.size[id];
        const isFocus = focus.has(id);
        const onRoute = routeNodes.has(id);
        const clickable = node.pillar !== null;
        const handle = () => node.pillar && onSelect(node.pillar);

        return (
          <g
            key={id}
            transform={`translate(${x - w / 2} ${y - h / 2})`}
            className={`flow-node ${isFocus ? 'is-focus' : ''} ${onRoute ? 'is-route' : ''} ${clickable ? 'is-clickable' : ''}`}
            role={clickable ? 'button' : undefined}
            tabIndex={clickable ? 0 : undefined}
            aria-label={clickable ? `${node.label} (${node.sub}) — show related pillar` : undefined}
            onClick={clickable ? handle : undefined}
            onKeyDown={
              clickable
                ? (ev) => {
                    if (ev.key === 'Enter' || ev.key === ' ') {
                      ev.preventDefault();
                      handle();
                    }
                  }
                : undefined
            }
          >
            {isFocus && animate && (
              <rect className="flow-node-pulse" x={-4} y={-4} width={w + 8} height={h + 8} rx={h / 2.6 + 4} fill="none" />
            )}
            <rect className="flow-node-box" width={w} height={h} rx={h / 2.6} />
            <text x={w / 2} y={h / 2 - layout.font * 0.15} textAnchor="middle" className="flow-node-label" fontSize={layout.font}>
              {node.label}
            </text>
            <text x={w / 2} y={h / 2 + layout.font * 0.95} textAnchor="middle" className="flow-node-sub" fontSize={layout.font * 0.72}>
              {node.sub}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* Section                                                             */
/* ------------------------------------------------------------------ */

export const GenAIArchitecture: React.FC = () => {
  const [activePillarId, setActivePillarId] = useState<string>('multi-agent');
  const [isLive, setIsLive] = useState(false);
  const [animate, setAnimate] = useState(true);
  const stageRef = useRef<HTMLDivElement | null>(null);

  // Start the draw-in once the diagram is on screen; respect reduced motion
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setAnimate(!reduce);
    if (reduce) {
      setIsLive(true);
      return;
    }
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsLive(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const activePillar = GEN_AI_PILLARS.find((p) => p.id === activePillarId) || GEN_AI_PILLARS[0];
  const ActiveIcon = activePillar.icon;

  return (
    <section id="gen-ai" className="py-14 relative" aria-label="Generative AI Interactive Architecture">
      {/* Header */}
      <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-10 text-left">
        <div className="lg:col-span-8 space-y-4">
          <div className="eyebrow">Gen AI &amp; Multi-Agent Architecture</div>
          <h2 className="font-display text-4xl sm:text-5xl font-bold text-ink leading-[1.04]">
            Interactive Gen AI Systems &amp; <span className="text-aurora">Agent Pipelines</span>
          </h2>
        </div>
        <p className="lg:col-span-4 text-sm sm:text-base text-ink-muted font-medium leading-relaxed lg:text-right">
          Watch a request travel through a production multi-agent system. Select a
          pillar, or tap any agent, to trace the route you will learn to build.
        </p>
      </Reveal>

      {/* Live pipeline stage */}
      <Reveal y={40}>
        <div
          ref={stageRef}
          className={`flow-stage panel-invert grain relative rounded-[1.75rem] overflow-hidden ${isLive ? 'is-live' : ''}`}
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(rgba(255,255,255,0.07) 1px, transparent 1.2px)',
              backgroundSize: '22px 22px',
            }}
          />
          <div
            aria-hidden="true"
            className="absolute -top-40 left-1/3 w-[30rem] h-[30rem] rounded-full opacity-20 blur-3xl pointer-events-none"
            style={{ background: 'radial-gradient(circle, #FF6A13 0%, transparent 62%)' }}
          />

          {/* Stage header */}
          <div className="relative flex flex-wrap items-center justify-between gap-3 px-5 sm:px-8 pt-5 sm:pt-7">
            <div className="flex items-center gap-2.5 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] opacity-80">
              <span className="relative flex w-2 h-2">
                <span className="absolute inset-0 rounded-full bg-[#FF6A13] animate-ping opacity-70 motion-reduce:hidden" />
                <span className="relative w-2 h-2 rounded-full bg-[#FF6A13]" />
              </span>
              Live Agent Pipeline
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.07] border border-white/10 text-[11px] font-semibold">
              <ActiveIcon className="w-3.5 h-3.5 text-[#FF8A3D]" />
              <span className="opacity-90">{activePillar.title}</span>
            </div>
          </div>

          {/* Graph: horizontal on ≥sm, vertical on phones */}
          <div className="relative px-3 sm:px-6 pb-4 sm:pb-6 pt-2">
            <AgentGraph
              layout={H_LAYOUT}
              activePillarId={activePillarId}
              onSelect={setActivePillarId}
              animate={animate && isLive}
              className="hidden sm:block w-full h-auto"
            />
            <AgentGraph
              layout={V_LAYOUT}
              activePillarId={activePillarId}
              onSelect={setActivePillarId}
              animate={animate && isLive}
              className="sm:hidden w-full max-w-[380px] mx-auto h-auto"
            />
          </div>

          {/* Caption: active pillar tagline */}
          <div className="relative border-t border-white/10 px-5 sm:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-left">
            <p key={activePillar.id} className="text-xs sm:text-[0.8125rem] opacity-80 animate-fade-in">
              {activePillar.tagline}
            </p>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#FFB547] shrink-0">
              {activePillar.metrics}
            </span>
          </div>
        </div>
      </Reveal>

      {/* Pillars */}
      <div className="pt-14 space-y-6 text-left">
        <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-ink flex items-center gap-2.5">
              <Cpu className="w-6 h-6 text-accent" />
              Generative AI Engineering Pillars Taught at TopQ
            </h3>
            <p className="text-xs sm:text-sm text-ink-muted">
              Select any pillar below to inspect its production stack, benchmark metrics, and hands-on deliverables.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-bold text-gold shrink-0" style={{ background: 'var(--gold-soft)' }}>
            <CheckCircle2 className="w-4 h-4" />
            32 Production Pull Requests per Fellow
          </div>
        </Reveal>

        {/* Pillar selector */}
        <Reveal stagger={0.08} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {GEN_AI_PILLARS.map((pillar, i) => {
            const Icon = pillar.icon;
            const isSelected = activePillarId === pillar.id;
            return (
              <button
                key={pillar.id}
                onClick={() => setActivePillarId(pillar.id)}
                aria-pressed={isSelected}
                className={`group text-left p-5 rounded-[1.25rem] border relative overflow-hidden transition-all duration-300 cursor-pointer ${
                  isSelected
                    ? 'bg-[var(--surface)] border-[var(--brand)] shadow-[0_16px_40px_-18px_rgba(255,106,19,0.55)] -translate-y-1'
                    : 'surface-tint hover:border-[var(--line-strong)] hover:-translate-y-0.5'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute top-0 left-0 h-[3px] bg-gradient-to-r from-[#FF6A13] to-[#FFB547] transition-all duration-500 ${isSelected ? 'w-full' : 'w-0'}`}
                />
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors duration-300 ${
                        isSelected ? 'bg-[var(--brand)] text-[var(--brand-ink)]' : 'bg-[var(--accent-soft)] text-accent'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="font-mono text-[10px] text-ink-faint">0{i + 1}</span>
                  </div>
                  <div>
                    <h4 className="font-display text-base font-bold text-ink leading-snug">{pillar.title}</h4>
                    <p className="text-xs text-ink-muted mt-1.5 line-clamp-2 leading-relaxed">{pillar.tagline}</p>
                  </div>
                  <div className="pt-2.5 border-t hairline flex items-center justify-between text-xs font-semibold text-accent">
                    <span>View Details</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </button>
            );
          })}
        </Reveal>

        {/* Deep dive */}
        <div key={activePillar.id} className="surface-card rounded-[1.5rem] p-6 sm:p-8 space-y-6 animate-fade-in">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b hairline pb-5">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl panel-invert flex items-center justify-center">
                <ActiveIcon className="w-6 h-6 text-[#FF8A3D]" />
              </div>
              <div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-accent">
                  Curriculum Deep Dive
                </div>
                <h4 className="font-display text-xl sm:text-2xl font-bold text-ink">{activePillar.title}</h4>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[var(--accent-soft)] text-xs font-semibold text-ink">
              <TrendingUp className="w-4 h-4 text-accent" />
              Benchmark Target: <span className="font-bold text-accent">{activePillar.metrics}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-3">
              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-ink-faint flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-accent" />
                Key Architecture Topics Covered
              </div>
              <ul className="space-y-2.5">
                {activePillar.topics.map((topic) => (
                  <li key={topic} className="flex items-start gap-2.5 text-xs sm:text-sm text-ink-muted font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--brand)] mt-2 shrink-0" />
                    <span>{topic}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-5">
              <div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-ink-faint mb-2.5">
                  Production Tech Stack Handled
                </div>
                <div className="flex flex-wrap gap-2">
                  {activePillar.stack.map((tech) => (
                    <span key={tech} className="px-2.5 py-1 rounded-lg surface-tint text-ink text-xs font-mono font-semibold">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-2xl panel-invert">
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#FFB547] flex items-center gap-1.5 mb-1.5">
                  <Zap className="w-3.5 h-3.5" />
                  Shipped Production Capstone
                </div>
                <p className="text-xs sm:text-sm font-semibold opacity-90">{activePillar.prodProject}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default GenAIArchitecture;
