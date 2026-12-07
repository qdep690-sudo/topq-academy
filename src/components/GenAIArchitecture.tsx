/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TOPq Academy - GenAIArchitecture Component (#gen-ai)
 * "AI Engineering Lab": an animated mentor character (Q) walks visitors
 * through a production multi-agent pipeline built as an isometric lab.
 *
 * - Every pipeline component is a workstation (plinth + hologram); data orbs
 *   travel the floor conduits between them, including the critic → planner
 *   self-reflection loop.
 * - Desktop (lg+): the lab pins and the tour is driven by scroll, so it
 *   reverses naturally when scrolling up. Controls jump, play, replay or skip.
 * - Below lg: vertical lab, tour autoplays when it scrolls into view.
 * - Reduced motion: no pin, no travel, opens straight into explore mode.
 * - Explore mode: the four learning pillars become selectable stations; the
 *   mentor introduces each one and the lab highlights its route.
 */

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Bot,
  Database,
  Cpu,
  ShieldCheck,
  Zap,
  CheckCircle2,
  TrendingUp,
  Layers,
  Play,
  Pause,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  SkipForward,
} from 'lucide-react';
import { Reveal, gsap, ScrollTrigger } from '../lib/anim';
import { pauseWhenOffscreen } from '../lib/offscreen';
import { scrollToY } from '../lib/smoothScroll';

/* ------------------------------------------------------------------ */
/* Pillar content (unchanged)                                          */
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
/* Pipeline model (unchanged relationships)                            */
/* ------------------------------------------------------------------ */

type NodeId = 'query' | 'planner' | 'rag' | 'tools' | 'slm' | 'critic' | 'output';
type EdgeId = 'q-p' | 'p-r' | 'p-t' | 'p-s' | 'r-c' | 't-c' | 's-c' | 'c-o' | 'loop';

const NODES: Record<NodeId, { label: string; sub: string; pillar: string | null }> = {
  query: { label: 'Learner Query', sub: 'Input', pillar: null },
  planner: { label: 'Planner Agent', sub: 'LangGraph', pillar: 'multi-agent' },
  rag: { label: 'Retriever', sub: 'Qdrant HNSW', pillar: 'production-rag' },
  tools: { label: 'Tool Executor', sub: 'Anthropic MCP', pillar: 'multi-agent' },
  slm: { label: 'Domain SLM', sub: 'vLLM', pillar: 'fine-tuning' },
  critic: { label: 'Critic & Guardrails', sub: 'NeMo Guardrails', pillar: 'llmops-eval' },
  output: { label: 'Verified Answer', sub: 'LangSmith', pillar: 'llmops-eval' },
};

const EDGES: { id: EdgeId; from: NodeId; to: NodeId }[] = [
  { id: 'q-p', from: 'query', to: 'planner' },
  { id: 'p-r', from: 'planner', to: 'rag' },
  { id: 'p-t', from: 'planner', to: 'tools' },
  { id: 'p-s', from: 'planner', to: 'slm' },
  { id: 'r-c', from: 'rag', to: 'critic' },
  { id: 't-c', from: 'tools', to: 'critic' },
  { id: 's-c', from: 'slm', to: 'critic' },
  { id: 'c-o', from: 'critic', to: 'output' },
  { id: 'loop', from: 'critic', to: 'planner' },
];

const ROUTES: Record<string, { edges: EdgeId[]; focus: NodeId[] }> = {
  'multi-agent': { edges: ['q-p', 'p-r', 'p-t', 'r-c', 't-c', 'c-o', 'loop'], focus: ['planner', 'tools', 'critic'] },
  'production-rag': { edges: ['q-p', 'p-r', 'r-c', 'c-o'], focus: ['rag'] },
  'fine-tuning': { edges: ['q-p', 'p-s', 's-c', 'c-o'], focus: ['slm'] },
  'llmops-eval': { edges: ['q-p', 'p-r', 'p-t', 'p-s', 'r-c', 't-c', 's-c', 'c-o'], focus: ['critic', 'output'] },
};

/* ------------------------------------------------------------------ */
/* Guided tour                                                         */
/* ------------------------------------------------------------------ */

interface TourStep {
  key: string;
  rail: string;
  kicker: string;
  title: string;
  body: string;
  focus: NodeId | null;
  /** conduits that stay lit from this step on */
  lit: EdgeId[];
  /** orb travel: groups run one after another, edges in a group run together */
  travel: EdgeId[][] | 'in';
}

const STEPS: TourStep[] = [
  {
    key: 'intro', rail: 'Briefing', kicker: 'Your lab mentor', title: "Hi, I'm Q.",
    body: "Let's follow one learner's request through a production multi-agent system, station by station.",
    focus: null, lit: [], travel: [],
  },
  {
    key: 'query', rail: 'Learner Query', kicker: 'Step 01 / 07', title: 'Learner Query',
    body: 'A question enters the lab and becomes a task the system can work on.',
    focus: 'query', lit: [], travel: 'in',
  },
  {
    key: 'planner', rail: 'Planner Agent', kicker: 'Step 02 / 07', title: 'Planner Agent · LangGraph',
    body: 'The planner breaks the task down and dispatches it to the Retriever, the Tool Executor and the Domain SLM.',
    focus: 'planner', lit: ['q-p', 'p-r', 'p-t', 'p-s'], travel: [['q-p'], ['p-r', 'p-t', 'p-s']],
  },
  {
    key: 'rag', rail: 'Retriever', kicker: 'Step 03 / 07', title: 'Retriever · Qdrant HNSW',
    body: 'It searches the vector knowledge base for the context the answer needs.',
    focus: 'rag', lit: [], travel: [],
  },
  {
    key: 'tools', rail: 'Tool Executor', kicker: 'Step 04 / 07', title: 'Tool Executor · Anthropic MCP',
    body: 'It calls the external tools the task needs and hands back their results.',
    focus: 'tools', lit: [], travel: [],
  },
  {
    key: 'critic', rail: 'Critic & Guardrails', kicker: 'Step 05 / 07', title: 'Critic & Guardrails · NeMo Guardrails',
    body: 'Every result is validated here before anything is allowed to reach the learner.',
    focus: 'critic', lit: ['r-c', 't-c'], travel: [['r-c', 't-c']],
  },
  {
    key: 'reflect', rail: 'Self-Reflection Loop', kicker: 'Step 06 / 07', title: 'Self-Reflection Loop · Domain SLM',
    body: "Not good enough yet? The critic sends the work back to the planner, and the Domain SLM on vLLM re-drafts it.",
    focus: 'slm', lit: ['loop', 's-c'], travel: [['loop'], ['p-s'], ['s-c']],
  },
  {
    key: 'answer', rail: 'Verified Answer', kicker: 'Step 07 / 07', title: 'Verified Answer · LangSmith',
    body: 'Only checked output is delivered, with every step of the run traced.',
    focus: 'output', lit: ['c-o'], travel: [['c-o']],
  },
  {
    key: 'explore', rail: 'Explore', kicker: 'Your turn', title: 'Pick a learning station',
    body: 'Choose one of the four stations below, or tap any module in the lab, to see how we teach it.',
    focus: null, lit: [], travel: [],
  },
];

const N = STEPS.length;
const FINAL = N - 1;
const PIN_TOP = 84; // navbar (4.5rem) + breathing room

/* ------------------------------------------------------------------ */
/* Lab layouts                                                         */
/* ------------------------------------------------------------------ */

type Pt = [number, number];

interface LabLayout {
  kind: 'wide' | 'tall';
  w: number;
  h: number;
  pos: Record<NodeId, Pt>;
  pl: { w: number; h: number; d: number };
  font: number;
  sub: number;
  mentor: { x: number; y: number; s: number };
  loop: string;
  loopLabel: string;
  loopFont: number;
  dock: Pt;
  bubble: React.CSSProperties;
}

const WIDE: LabLayout = {
  kind: 'wide',
  w: 1200,
  h: 640,
  pos: {
    query: [370, 330],
    planner: [530, 330],
    rag: [660, 180],
    tools: [750, 330],
    slm: [838, 480],
    critic: [975, 330],
    output: [1125, 330],
  },
  pl: { w: 52, h: 26, d: 18 },
  font: 15,
  sub: 11.5,
  mentor: { x: 20, y: 150, s: 0.95 },
  loop: 'M 975 348 C 1000 690, 505 690, 530 348',
  loopLabel: 'M 530 348 C 505 690, 1000 690, 975 348',
  loopFont: 11,
  dock: [600, 640],
  bubble: { left: '21%', top: '3%', width: '31%' },
};

const TALL: LabLayout = {
  kind: 'tall',
  w: 600,
  h: 1140,
  pos: {
    query: [300, 360],
    planner: [300, 530],
    rag: [150, 700],
    tools: [300, 700],
    slm: [450, 700],
    critic: [300, 870],
    output: [300, 1040],
  },
  pl: { w: 50, h: 25, d: 18 },
  font: 18,
  sub: 13.5,
  mentor: { x: 0, y: 30, s: 0.78 },
  loop: 'M 300 888 C 690 888, 690 548, 300 548',
  loopLabel: 'M 300 888 C 690 888, 690 548, 300 548',
  loopFont: 13,
  dock: [300, 1140],
  bubble: { left: '35%', top: '2.5%', width: '63%' },
};

const SHOULDER: Pt = [172, 182]; // pointing-arm pivot in mentor space
const ARM_LEN = 142;
const BEAM_H = 86;
const GLYPH_Y = 60;

const edgePath = (L: LabLayout, e: { id: EdgeId; from: NodeId; to: NodeId }): string => {
  if (e.id === 'loop') return L.loop;
  const [x1, y1] = L.pos[e.from];
  const [x2, y2] = L.pos[e.to];
  const a = y1 + L.pl.d;
  const b = y2 + L.pl.d;
  if (L.kind === 'wide') {
    const mx = (x1 + x2) / 2;
    return `M ${x1} ${a} C ${mx} ${a}, ${mx} ${b}, ${x2} ${b}`;
  }
  const my = (a + b) / 2;
  return `M ${x1} ${a} C ${x1} ${my}, ${x2} ${my}, ${x2} ${b}`;
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/* ------------------------------------------------------------------ */
/* Station holograms                                                   */
/* ------------------------------------------------------------------ */

const Glyph: React.FC<{ id: NodeId }> = ({ id }) => {
  switch (id) {
    case 'query':
      return (
        <>
          <rect x={-18} y={-15} width={36} height={24} rx={7} />
          <path d="M-8 9 L-12 17 L-1 9" />
          {[-8, 0, 8].map((x) => (
            <circle key={x} className="g-dot" cx={x} cy={-3} r={2.3} />
          ))}
        </>
      );
    case 'planner':
      return (
        <>
          <circle cx={0} cy={-13} r={4.5} />
          {[-14, 0, 14].map((x) => (
            <React.Fragment key={x}>
              <path className="g-branch" d={`M0 -8 L${x} 7`} />
              <circle cx={x} cy={11} r={3.6} />
            </React.Fragment>
          ))}
        </>
      );
    case 'rag':
      return (
        <>
          <ellipse cx={0} cy={-11} rx={14} ry={5} />
          <path d="M-14 -11 v20 a14 5 0 0 0 28 0 v-20" />
          <path d="M-14 -1 a14 5 0 0 0 28 0" />
          <ellipse className="g-scan" cx={0} cy={0} rx={19} ry={6.5} />
        </>
      );
    case 'tools':
      return (
        <g className="g-gear">
          <circle r={12} strokeWidth={6} strokeDasharray="4.2 3.3" />
          <circle r={5} />
        </g>
      );
    case 'slm':
      return (
        <>
          <rect x={-12} y={-12} width={24} height={24} rx={4} />
          <rect className="g-core" x={-5.5} y={-5.5} width={11} height={11} rx={2} />
          {[-6, 0, 6].map((v) => (
            <React.Fragment key={v}>
              <path d={`M${v} -12 v-5 M${v} 12 v5 M-12 ${v} h-5 M12 ${v} h5`} />
            </React.Fragment>
          ))}
        </>
      );
    case 'critic':
      return (
        <>
          <path d="M0 -17 L14 -11 V0 C14 9 7 15 0 18 C-7 15 -14 9 -14 0 V-11 Z" />
          <path className="g-check" pathLength={1} d="M-6 0 L-1 5 L7 -5" />
          <path className="g-scan" d="M-12 0 H12" />
        </>
      );
    case 'output':
      return (
        <>
          <circle className="g-burst" r={15} />
          <circle r={15} />
          <path className="g-check" pathLength={1} d="M-7 0 L-2 5 L8 -6" />
        </>
      );
  }
};

/* ------------------------------------------------------------------ */
/* Mentor character (drawn in a 260 × 380 local space)                */
/* ------------------------------------------------------------------ */

const Mentor: React.FC<{ uid: string; talkKey: string; beats: number; badge: string; motion: boolean }> = ({
  uid,
  talkKey,
  beats,
  badge,
  motion,
}) => (
  <>
    <ellipse className="m-shadow" cx={130} cy={372} rx={66} ry={11} />
    <ellipse className="m-pad" cx={130} cy={362} rx={44} ry={8.5} />
    <g className="m-body">
      <ellipse cx={130} cy={338} rx={30} ry={9} fill={`url(#${uid}-glow)`} />

      {/* idle arm + holo tablet */}
      <g>
        <rect x={79} y={178} width={18} height={62} rx={9} className="m-limb" />
        <g transform="translate(88 234) rotate(30)">
          <rect x={-8} y={0} width={16} height={52} rx={8} className="m-limb" />
          <circle cx={0} cy={56} r={9} className="m-hand" />
        </g>
        <circle cx={88} cy={234} r={8} className="m-joint" />
        <g className="m-tablet" transform="translate(48 250) rotate(-8)">
          <path d="M-30 -18 L26 -22 L30 12 L-26 16 Z" />
          <text x={0} y={-2} textAnchor="middle">{badge}</text>
          <path className="m-tablet-line" d="M-18 7 L16 4.5" />
        </g>
      </g>

      {/* torso */}
      <path
        className="m-shell"
        fill={`url(#${uid}-shell)`}
        d="M84 188 Q84 166 106 164 L154 164 Q176 166 176 188 L168 298 Q164 326 130 330 Q96 326 92 298 Z"
      />
      <path className="m-trim" d="M97 292 Q130 305 163 292" />
      <rect x={109} y={190} width={42} height={50} rx={13} className="m-visor" />
      <circle cx={130} cy={215} r={15} fill={`url(#${uid}-glow)`} className="m-core-glow" />
      <circle cx={130} cy={215} r={6} className="m-core" />
      <circle cx={84} cy={182} r={11} className="m-joint" />
      <rect x={122} y={146} width={16} height={22} rx={5} className="m-visor" />

      {/* head */}
      <g className="m-head">
        <line x1={130} y1={37} x2={130} y2={50} className="m-stem" />
        <ellipse cx={130} cy={30} rx={30} ry={7} className="m-halo" />
        {motion && (
          <circle r={3.2} className="m-halo-dot">
            <animateMotion dur="3.4s" repeatCount="indefinite" path="M100 30 a30 7 0 1 0 60 0 a30 7 0 1 0 -60 0" />
          </circle>
        )}
        <circle cx={79} cy={100} r={12} className="m-visor" />
        <circle cx={79} cy={100} r={4.5} className="m-core" />
        <circle cx={181} cy={100} r={12} className="m-visor" />
        <circle cx={181} cy={100} r={4.5} className="m-core" />
        <rect x={80} y={48} width={100} height={102} rx={44} className="m-shell" fill={`url(#${uid}-shell)`} />
        <rect x={90} y={72} width={80} height={52} rx={24} className="m-visor" />
        <path d="M100 81 Q113 74 131 75" className="m-gloss" />
        <rect className="m-eye" x={105} y={88} width={14} height={17} rx={7} />
        <rect className="m-eye" x={141} y={88} width={14} height={17} rx={7} />
        <g key={talkKey} className={`m-mouth ${motion ? 'is-talking' : ''}`} style={{ ['--beats' as string]: beats }}>
          <rect x={119} y={111} width={5} height={4} rx={2} />
          <rect x={127.5} y={111} width={5} height={4} rx={2} />
          <rect x={136} y={111} width={5} height={4} rx={2} />
        </g>
      </g>

      {/* pointing arm (rotated around SHOULDER by GSAP) */}
      <g className="m-arm">
        <rect x={172} y={173} width={64} height={18} rx={9} className="m-limb" />
        <circle cx={236} cy={182} r={8.5} className="m-joint" />
        <rect x={234} y={174.5} width={52} height={15} rx={7.5} className="m-limb" />
        <circle cx={292} cy={182} r={9} className="m-hand" />
        <rect x={296} y={178.5} width={16} height={7} rx={3.5} className="m-hand" />
        <circle cx={314} cy={182} r={9} fill={`url(#${uid}-glow)`} />
        <circle cx={172} cy={182} r={11} className="m-joint" />
      </g>
    </g>
  </>
);

/* ------------------------------------------------------------------ */
/* Speech bubble with type-on body                                     */
/* ------------------------------------------------------------------ */

interface Speech {
  kicker: string;
  title: string;
  body: string;
  metric?: string;
}

const MentorBubble: React.FC<{ speech: Speech; motion: boolean; kind: LabLayout['kind']; style: React.CSSProperties }> = ({
  speech,
  motion,
  kind,
  style,
}) => {
  const [n, setN] = useState(motion ? 0 : speech.body.length);

  useEffect(() => {
    if (!motion) {
      setN(speech.body.length);
      return;
    }
    setN(0);
    let i = 0;
    const id = window.setInterval(() => {
      i += 2;
      setN(Math.min(i, speech.body.length));
      if (i >= speech.body.length) window.clearInterval(id);
    }, 24);
    return () => window.clearInterval(id);
  }, [speech.body, motion]);

  return (
    <div key={speech.title} className={`lab-bubble lab-bubble--${kind}`} style={style} aria-hidden="true">
      <div className="lab-bubble-kicker">{speech.kicker}</div>
      <div className="lab-bubble-title">{speech.title}</div>
      <p className="lab-bubble-body">
        <span className="lab-ghost">{speech.body}</span>
        <span>
          {speech.body.slice(0, n)}
          {n < speech.body.length && <span className="lab-caret" />}
        </span>
      </p>
      {speech.metric && (
        <div className="lab-bubble-chip">
          <TrendingUp className="w-3.5 h-3.5" />
          {speech.metric}
        </div>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Section                                                             */
/* ------------------------------------------------------------------ */

export const GenAIArchitecture: React.FC = () => {
  const [activePillarId, setActivePillarId] = useState<string>('multi-agent');
  const [touched, setTouched] = useState(false);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [isWide, setIsWide] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches);
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  const stageRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const travelRef = useRef<gsap.core.Timeline | null>(null);
  const waveRef = useRef<gsap.core.Tween | null>(null);
  const onScreenRef = useRef(false);
  const prevStepRef = useRef(0);
  const replayingRef = useRef(false);

  const rawId = React.useId();
  const uid = 'lab' + rawId.replace(/[^a-zA-Z0-9]/g, '');

  const L = isWide ? WIDE : TALL;
  const motion = !reduced;

  /* ---------- scroll wiring: pinned tour (desktop) / autoplay (smaller) ---------- */
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const mm = gsap.matchMedia();
    mm.add({ wide: '(min-width: 1024px)', reduce: '(prefers-reduced-motion: reduce)' }, (ctx) => {
      const { wide, reduce } = ctx.conditions as { wide: boolean; reduce: boolean };
      setIsWide(wide);
      setReduced(reduce);
      if (reduce) {
        setStep(FINAL);
        return;
      }
      if (wide) {
        stRef.current = ScrollTrigger.create({
          trigger: stage,
          pin: true,
          start: `top ${PIN_TOP}px`,
          end: () => `+=${Math.round(window.innerHeight * 3.4)}`,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => setStep(Math.min(FINAL, Math.floor(self.progress * N))),
        });
        return () => {
          stRef.current = null;
        };
      }
      return undefined;
    });
    return () => mm.revert();
  }, []);

  // The lab's SVG loops (conduit flow, ripples, beams, the mentor's glow) run on the main
  // thread; they wait while the lab itself is scrolled away, not only its whole band.
  useEffect(() => (stageRef.current ? pauseWhenOffscreen(stageRef.current) : undefined), []);

  // Smaller screens: start the tour when the lab scrolls into view; reset it
  // when the visitor scrolls back up above the lab.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || isWide || reduced) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setPlaying(true); // resumes from the current step
        } else {
          // off screen the tour waits (it kept stepping, typing and animating unseen)
          setPlaying(false);
          if (entry.boundingClientRect.top > 0) setStep(0);
        }
      },
      { rootMargin: '0px 0px -30% 0px' }
    );
    io.observe(stage);
    return () => io.disconnect();
  }, [isWide, reduced]);

  // Layout swaps change the stage height: re-measure every trigger on the page.
  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [isWide]);

  const goToStep = useCallback((n: number) => {
    const k = clamp(n, 0, FINAL);
    const st = stRef.current;
    if (st) {
      scrollToY(Math.round(st.start + (st.end - st.start) * ((k + 0.5) / N)));
    } else {
      setStep(k);
    }
  }, []);

  /* ---------- autoplay ---------- */
  useEffect(() => {
    if (step === 0) replayingRef.current = false;
    if (!playing) return;
    if (step >= FINAL && !replayingRef.current) {
      setPlaying(false);
      return;
    }
    const id = window.setTimeout(() => goToStep(step + 1), step === 0 ? 2900 : 2700);
    return () => window.clearTimeout(id);
  }, [playing, step, goToStep]);

  // On the pinned layout, the visitor taking the wheel ends autoplay.
  useEffect(() => {
    if (!playing || !stRef.current) return;
    const stop = () => setPlaying(false);
    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('touchstart', stop, { passive: true });
    return () => {
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchstart', stop);
    };
  }, [playing]);

  const replay = () => {
    setTouched(false);
    replayingRef.current = step !== 0;
    goToStep(0);
    setPlaying(true);
  };

  const selectPillar = (id: string, toggle = false) => {
    // Clicking the already-open station again closes it.
    if (toggle && touched && step === FINAL && id === activePillarId) {
      setTouched(false);
      return;
    }
    setActivePillarId(id);
    setTouched(true);
    setPlaying(false);
    if (step !== FINAL) goToStep(FINAL);
  };

  /* ---------- derived scene state ---------- */
  const explore = step === FINAL;
  const def = STEPS[step];
  const route = ROUTES[activePillarId] ?? ROUTES['multi-agent'];
  const activePillar = GEN_AI_PILLARS.find((p) => p.id === activePillarId) || GEN_AI_PILLARS[0];
  const pillarIndex = GEN_AI_PILLARS.indexOf(activePillar);
  const ActiveIcon = activePillar.icon;

  const powered = useMemo(
    () => new Set(STEPS.slice(0, step + 1).flatMap((s) => (s.focus ? [s.focus] : []))),
    [step]
  );
  const litEdges = useMemo(() => new Set(STEPS.slice(0, step + 1).flatMap((s) => s.lit)), [step]);
  const routeNodes = useMemo(() => {
    const s = new Set<NodeId>();
    EDGES.forEach((e) => {
      if (route.edges.includes(e.id)) {
        s.add(e.from);
        s.add(e.to);
      }
    });
    return s;
  }, [route]);

  const stationClass = (id: NodeId): string => {
    if (explore) {
      if (route.focus.includes(id)) return 'is-on is-focus';
      return routeNodes.has(id) ? 'is-on' : 'is-dim';
    }
    if (def.focus === id) return 'is-on is-focus';
    return powered.has(id) ? 'is-on' : '';
  };
  const edgeClass = (id: EdgeId): string => {
    if (explore) return route.edges.includes(id) ? 'is-lit' : 'is-dim';
    return litEdges.has(id) ? 'is-lit' : '';
  };

  const speech: Speech =
    explore && touched
      ? { kicker: `Station 0${pillarIndex + 1}`, title: activePillar.title, body: activePillar.tagline, metric: activePillar.metrics }
      : { kicker: def.kicker, title: def.title, body: def.body };

  const badge = explore ? 'LAB' : step === 0 ? 'HELLO' : `0${step}/07`;

  /* ---------- mentor aim ---------- */
  const target: Pt | null = useMemo(() => {
    if (explore) {
      if (!touched) return L.dock;
      const [x, y] = L.pos[route.focus[0]];
      return [x, y - 40];
    }
    if (!def.focus) return null;
    const [x, y] = L.pos[def.focus];
    return [x, y - 40];
  }, [explore, touched, route, def, L]);

  const shoulder: Pt = [L.mentor.x + SHOULDER[0] * L.mentor.s, L.mentor.y + SHOULDER[1] * L.mentor.s];
  const aimDeg = target ? clamp((Math.atan2(target[1] - shoulder[1], target[0] - shoulder[0]) * 180) / Math.PI, -65, 82) : -55;
  const aimRad = (aimDeg * Math.PI) / 180;
  const tip: Pt = [
    shoulder[0] + Math.cos(aimRad) * ARM_LEN * L.mentor.s,
    shoulder[1] + Math.sin(aimRad) * ARM_LEN * L.mentor.s,
  ];
  const beamEnd: Pt | null = target
    ? (() => {
        const dx = target[0] - tip[0];
        const dy = target[1] - tip[1];
        const len = Math.hypot(dx, dy);
        if (len < 60) return null;
        return [tip[0] + (dx / len) * (len - 34), tip[1] + (dy / len) * (len - 34)];
      })()
    : null;

  /* ---------- mentor idle life ---------- */
  useLayoutEffect(() => {
    const svg = svgRef.current;
    if (!svg || reduced) return;
    let loops: gsap.core.Animation[] = [];
    const ctx = gsap.context(() => {
      loops = [
        gsap.to('.m-body', { y: -7, duration: 1.9, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
        gsap.to('.m-shadow', { scale: 0.84, transformOrigin: '50% 50%', duration: 1.9, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
        gsap
          .timeline({ repeat: -1, repeatDelay: 3.4 })
          .to('.m-eye', { scaleY: 0.12, transformOrigin: '50% 50%', duration: 0.08, ease: 'power1.in' })
          .to('.m-eye', { scaleY: 1, duration: 0.14, ease: 'power1.out' }),
      ];
    }, svg);
    // the endless loops (and the wave) run only while the lab is on screen
    const io = new IntersectionObserver(([e]) => {
      onScreenRef.current = e.isIntersecting;
      [...loops, waveRef.current].forEach((a) => a && (e.isIntersecting ? a.resume() : a.pause()));
    });
    io.observe(svg);
    return () => {
      io.disconnect();
      ctx.revert();
    };
  }, [reduced, L.kind]);

  /* ---------- mentor gestures ---------- */
  const aimKey = target ? `${Math.round(aimDeg)}` : 'wave';
  useLayoutEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const arm = svg.querySelector('.m-arm');
    const head = svg.querySelector('.m-head');
    if (!arm || !head) return;
    waveRef.current?.kill();
    const dur = reduced ? 0 : 0.9;
    const armOrigin = `${SHOULDER[0]} ${SHOULDER[1]}`;
    const headOrigin = '130 150';
    if (!target) {
      gsap.to(arm, { rotation: -62, svgOrigin: armOrigin, duration: dur, ease: 'back.out(1.6)', overwrite: true });
      gsap.to(head, { rotation: -5, svgOrigin: headOrigin, duration: dur, overwrite: true });
      if (!reduced) {
        waveRef.current = gsap.to(arm, {
          rotation: -32,
          svgOrigin: armOrigin,
          duration: 0.42,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
          delay: dur,
          paused: !onScreenRef.current,
        });
      }
      return;
    }
    gsap.to(arm, { rotation: aimDeg, svgOrigin: armOrigin, duration: dur, ease: 'power3.out', overwrite: true });
    gsap.to(head, { rotation: clamp(aimDeg * 0.12, -6, 9), svgOrigin: headOrigin, duration: dur, ease: 'power2.out', overwrite: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aimKey, reduced, L.kind]);

  /* ---------- data orbs travelling the conduits ---------- */
  useEffect(() => {
    const prev = prevStepRef.current;
    prevStepRef.current = step;
    const svg = svgRef.current;
    if (!svg || reduced || step <= prev) return;
    travelRef.current?.kill();
    const orbs = svg.querySelectorAll('.lab-orb');
    gsap.set(orbs, { autoAlpha: 0 });
    const tl = gsap.timeline();
    travelRef.current = tl;
    const travel = STEPS[step].travel;

    if (travel === 'in') {
      const orb = svg.querySelector('.lab-orb-in');
      const [qx, qy] = L.pos.query;
      tl.fromTo(orb, { x: qx, y: qy - 190, scale: 0.4, autoAlpha: 0 }, { y: qy - 2, scale: 1, autoAlpha: 1, duration: 0.85, ease: 'power2.in' }, 0.1)
        .to(orb, { scale: 2.2, autoAlpha: 0, duration: 0.45, ease: 'power2.out' });
      return;
    }

    let t = 0.1;
    travel.forEach((group) => {
      let longest = 0;
      group.forEach((eid) => {
        const orb = svg.querySelector(`[data-orb="${eid}"]`);
        const path = svg.querySelector<SVGPathElement>(`[data-path="${eid}"]`);
        if (!orb || !path) return;
        const dur = eid === 'loop' ? 1.4 : 0.9;
        longest = Math.max(longest, dur);
        tl.set(orb, { autoAlpha: 1 }, t)
          .to(orb, { motionPath: { path, align: path, alignOrigin: [0.5, 0.5] }, duration: dur, ease: 'power1.inOut' }, t)
          .to(orb, { autoAlpha: 0, duration: 0.2 }, t + dur - 0.05);
      });
      t += longest + 0.05;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  useEffect(() => () => {
    travelRef.current?.kill();
    waveRef.current?.kill();
  }, []);

  /* ---------- render ---------- */
  const stationOrder = (Object.keys(NODES) as NodeId[]).sort((a, b) => L.pos[a][1] - L.pos[b][1]);
  const { w: pw, h: ph, d: pd } = L.pl;
  const topRhombus = `M0 ${-ph} L${pw} 0 L0 ${ph} L${-pw} 0 Z`;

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

      {/* ---------------- The lab ---------------- */}
      <div ref={stageRef} className={`lab-stage ${explore ? 'is-explore' : ''}`}>
        {/* Control bar */}
        <div className="lab-bar">
          <div className="lab-bar-title">
            <span className="lab-live-dot" aria-hidden="true" />
            AI Engineering Lab
            <span className="lab-bar-step">· {def.rail}</span>
          </div>

          <div className="lab-rail" role="group" aria-label="Pipeline tour steps">
            {STEPS.map((s, i) => (
              <button
                key={s.key}
                type="button"
                className={`lab-rail-seg ${i === step ? 'is-current' : ''} ${i < step ? 'is-done' : ''}`}
                aria-label={`Tour step: ${s.rail}`}
                aria-current={i === step ? 'step' : undefined}
                title={s.rail}
                onClick={() => {
                  setPlaying(false);
                  goToStep(i);
                }}
              >
                <span />
              </button>
            ))}
          </div>

          <div className="lab-ctrls">
            <button type="button" className="lab-ctrl" aria-label="Previous step" disabled={step === 0}
              onClick={() => { setPlaying(false); goToStep(step - 1); }}>
              <ChevronLeft />
            </button>
            <button type="button" className="lab-ctrl" aria-label={playing ? 'Pause tour' : 'Play tour'}
              onClick={() => (explore ? replay() : setPlaying((p) => !p))}>
              {playing ? <Pause /> : <Play />}
            </button>
            <button type="button" className="lab-ctrl" aria-label="Next step" disabled={explore}
              onClick={() => { setPlaying(false); goToStep(step + 1); }}>
              <ChevronRight />
            </button>
            <button type="button" className="lab-ctrl" aria-label="Replay tour" onClick={replay}>
              <RotateCcw />
            </button>
            <button type="button" className="lab-ctrl lab-ctrl--wide" disabled={explore}
              onClick={() => { setPlaying(false); goToStep(FINAL); }}>
              Explore <SkipForward />
            </button>
          </div>
        </div>

        {/* Scene */}
        <div className={`lab-scene lab-scene--${L.kind}`}>
          <svg
            key={L.kind}
            ref={svgRef}
            viewBox={`0 0 ${L.w} ${L.h}`}
            className="lab-svg"
            role="group"
            aria-label="AI engineering lab: learner query, planner agent, retriever, tool executor, domain SLM, critic and guardrails, verified answer, with a self-reflection loop from the critic back to the planner."
          >
            <defs>
              <linearGradient id={`${uid}-shell`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" style={{ stopColor: 'var(--m-shell-a)' }} />
                <stop offset="100%" style={{ stopColor: 'var(--m-shell-b)' }} />
              </linearGradient>
              <radialGradient id={`${uid}-glow`}>
                <stop offset="0%" stopColor="#ffb547" stopOpacity="1" />
                <stop offset="45%" stopColor="#ff6a13" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#ff6a13" stopOpacity="0" />
              </radialGradient>
              <linearGradient id={`${uid}-beam`} x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%" stopColor="#ff6a13" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#ff6a13" stopOpacity="0" />
              </linearGradient>
              <pattern id={`${uid}-grid`} width="60" height="34.64" patternUnits="userSpaceOnUse">
                <path d="M0 17.32 L30 0 L60 17.32 L30 34.64 Z" className="lab-grid-line" />
              </pattern>
              <radialGradient id={`${uid}-fade`} cx="0.6" cy="0.6" r="0.6">
                <stop offset="0%" stopColor="#fff" stopOpacity="1" />
                <stop offset="100%" stopColor="#fff" stopOpacity="0" />
              </radialGradient>
              <mask id={`${uid}-mask`}>
                <rect width={L.w} height={L.h} fill={`url(#${uid}-fade)`} />
              </mask>
            </defs>

            {/* lab floor */}
            <rect width={L.w} height={L.h} fill={`url(#${uid}-grid)`} mask={`url(#${uid}-mask)`} />

            {/* conduits */}
            {EDGES.map((e) => {
              const d = edgePath(L, e);
              return (
                <g key={e.id}>
                  <path d={d} className="lab-groove" />
                  <path
                    id={`${uid}-e-${e.id}`}
                    data-path={e.id}
                    d={d}
                    className={`lab-wire ${e.id === 'loop' ? 'lab-wire--loop' : ''} ${edgeClass(e.id)}`}
                  />
                </g>
              );
            })}
            <path id={`${uid}-looplabel`} d={L.loopLabel} fill="none" stroke="none" />
            <text className={`lab-loop-label ${edgeClass('loop')}`} fontSize={L.loopFont} dy={-9}>
              <textPath href={`#${uid}-looplabel`} startOffset="50%" textAnchor="middle">
                SELF-REFLECTION LOOP
              </textPath>
            </text>

            {/* ambient data streams in explore mode */}
            {explore && motion && (
              <g key={activePillarId}>
                {route.edges.map((eid, i) => (
                  <circle key={eid} r={3.6} className="lab-spark">
                    <animateMotion dur={eid === 'loop' ? '2.8s' : '1.8s'} begin={`${(i % 3) * 0.45}s`} repeatCount="indefinite">
                      <mpath href={`#${uid}-e-${eid}`} />
                    </animateMotion>
                  </circle>
                ))}
              </g>
            )}

            {/* workstations */}
            {stationOrder.map((id) => {
              const node = NODES[id];
              const [x, y] = L.pos[id];
              const clickable = node.pillar !== null;
              const handle = () => node.pillar && selectPillar(node.pillar);
              return (
                <g
                  key={id}
                  transform={`translate(${x} ${y})`}
                  className={`lab-st ${stationClass(id)} ${clickable ? 'is-clickable' : ''}`}
                  role={clickable ? 'button' : undefined}
                  tabIndex={clickable ? 0 : undefined}
                  aria-label={clickable ? `${node.label} (${node.sub}): show related learning station` : undefined}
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
                  <ellipse className="lab-ripple" cx={0} cy={pd} rx={pw * 1.35} ry={ph * 1.35} />
                  <path className="lab-pl-left" d={`M${-pw} 0 L0 ${ph} L0 ${ph + pd} L${-pw} ${pd} Z`} />
                  <path className="lab-pl-right" d={`M${pw} 0 L0 ${ph} L0 ${ph + pd} L${pw} ${pd} Z`} />
                  <path className="lab-pl-top" d={topRhombus} />
                  <path className="lab-pl-core" d={`M0 ${-ph * 0.55} L${pw * 0.55} 0 L0 ${ph * 0.55} L${-pw * 0.55} 0 Z`} />
                  <path className="lab-pl-rim" d={topRhombus} />
                  <polygon
                    className="lab-beam"
                    points={`${-pw * 0.5},0 ${pw * 0.5},0 ${pw * 0.3},${-BEAM_H} ${-pw * 0.3},${-BEAM_H}`}
                    fill={`url(#${uid}-beam)`}
                  />
                  <g transform={`translate(0 ${-GLYPH_Y})`}>
                    <g className={`lab-glyph lab-glyph--${id}`}>
                      <Glyph id={id} />
                    </g>
                  </g>
                  <text className="lab-label" y={ph + pd + L.font * 1.3} textAnchor="middle" fontSize={L.font}>
                    {node.label}
                  </text>
                  <text className="lab-sub" y={ph + pd + L.font * 1.3 + L.sub * 1.35} textAnchor="middle" fontSize={L.sub}>
                    {node.sub}
                  </text>
                </g>
              );
            })}

            {/* travelling orbs */}
            {EDGES.map((e) => (
              <g key={e.id} className="lab-orb" data-orb={e.id} opacity={0}>
                <circle r={13} fill={`url(#${uid}-glow)`} />
                <circle r={4.6} className="lab-orb-core" />
              </g>
            ))}
            <g className="lab-orb lab-orb-in" opacity={0}>
              <circle r={15} fill={`url(#${uid}-glow)`} />
              <circle r={5} className="lab-orb-core" />
            </g>

            {/* mentor pointer beam */}
            {beamEnd && (
              <line
                key={aimKey}
                className="m-beam"
                x1={tip[0]}
                y1={tip[1]}
                x2={beamEnd[0]}
                y2={beamEnd[1]}
              />
            )}

            {/* mentor */}
            <g transform={`translate(${L.mentor.x} ${L.mentor.y}) scale(${L.mentor.s})`}>
              <Mentor
                uid={uid}
                talkKey={speech.title + speech.body}
                beats={Math.ceil(speech.body.length / 6)}
                badge={badge}
                motion={motion}
              />
            </g>
          </svg>

          <MentorBubble speech={speech} motion={motion} kind={L.kind} style={L.bubble} />
          <p className="sr-only" aria-live="polite">
            {speech.title}. {speech.body}
          </p>
        </div>

        {/* Learning-station dock */}
        <div className={`lab-dock ${explore ? 'is-live' : 'is-standby'}`}>
          <div className="lab-dock-label">
            Learning stations
            <span>{explore ? 'select one' : 'unlock after the tour'}</span>
          </div>
          {GEN_AI_PILLARS.map((pillar, i) => {
            const Icon = pillar.icon;
            const selected = explore && touched && pillar.id === activePillarId;
            return (
              <button
                key={pillar.id}
                type="button"
                className={`lab-pod ${selected ? 'is-selected' : ''}`}
                style={{ ['--i' as string]: i }}
                aria-pressed={selected}
                onClick={() => selectPillar(pillar.id, true)}
              >
                <span className="lab-pod-lens">
                  <Icon className="w-[18px] h-[18px]" />
                </span>
                <span className="min-w-0">
                  <span className="lab-pod-num">Station 0{i + 1}</span>
                  <span className="lab-pod-title">{pillar.title}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ---------------- Pillar deep dive ---------------- */}
      <div className="pt-12 space-y-6 text-left">
        <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-ink flex items-center gap-2.5">
              <Cpu className="w-6 h-6 text-accent" />
              Generative AI Engineering Pillars Taught at TOPq Academy
            </h3>
            <p className="text-xs sm:text-sm text-ink-muted">
              Select any learning station in the lab to inspect its production stack, benchmark metrics, and hands-on deliverables.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-bold text-gold shrink-0" style={{ background: 'var(--gold-soft)' }}>
            <CheckCircle2 className="w-4 h-4" />
            32 Production Pull Requests per Fellow
          </div>
        </Reveal>

        {touched && (
        <div key={activePillar.id} className="lab-dossier surface-card rounded-[1.5rem] p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b hairline pb-5">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl panel-invert flex items-center justify-center">
                <ActiveIcon className="w-6 h-6 text-[#FF8A3D]" />
              </div>
              <div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-accent">
                  Curriculum Deep Dive · Station 0{pillarIndex + 1}
                </div>
                <h4 className="font-display text-xl sm:text-2xl font-bold text-ink">{activePillar.title}</h4>
                <p className="text-xs sm:text-sm text-ink-muted mt-1">{activePillar.tagline}</p>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[var(--accent-soft)] text-xs font-semibold text-ink shrink-0">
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
                {activePillar.topics.map((topic, i) => (
                  <li
                    key={topic}
                    className="lab-topic flex items-start gap-2.5 text-xs sm:text-sm text-ink-muted font-medium"
                    style={{ ['--i' as string]: i }}
                  >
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
        )}
      </div>
    </section>
  );
};

export default GenAIArchitecture;
