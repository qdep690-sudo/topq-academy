/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - technologies taught across the programs.
 * Used by the hero's logo orbit (HeroOrbit).
 * Cloud descriptions come from the original certificate panel; framework
 * descriptions come from the course tracks / Gen AI pillar content.
 * Logos: cloud PNGs from public/assets/logos, the rest from simple-icons (CC0).
 */

import React from 'react';
import {
  siLanggraph,
  siCrewai,
  siPytorch,
  siHuggingface,
  siFastapi,
  siNextdotjs,
  siDocker,
  siPython,
} from 'simple-icons';

export type TechLayer = 'apps' | 'agents' | 'models' | 'cloud';

export interface Tech {
  id: string;
  name: string;
  /** Short category / provider line */
  kicker: string;
  desc: string;
  layer: TechLayer;
  logo: { kind: 'img'; src: string } | { kind: 'svg'; path: string; hex: string };
}

const icon = (si: { path: string; hex: string }) => ({ kind: 'svg' as const, path: si.path, hex: si.hex });

export const TECH_STACKS: Tech[] = [
  // Cloud foundation (from the original certificate panel)
  { id: 'aws', name: 'AWS', kicker: 'Amazon Web Services', desc: 'Deploy agents on Bedrock, Lambda & ECS.', layer: 'cloud', logo: { kind: 'img', src: '/assets/logos/aws.png' } },
  { id: 'gcp', name: 'Google Cloud', kicker: 'GCP', desc: 'Ship Vertex AI and Cloud Run services.', layer: 'cloud', logo: { kind: 'img', src: '/assets/logos/gcp.png' } },
  { id: 'azure', name: 'Azure', kicker: 'Microsoft', desc: 'Run Azure OpenAI and Container Apps.', layer: 'cloud', logo: { kind: 'img', src: '/assets/logos/azure.png' } },

  // Agents
  { id: 'langgraph', name: 'LangGraph', kicker: 'Agent orchestration', desc: 'State graphs, persistent checkpointers and human-in-the-loop gates.', layer: 'agents', logo: icon(siLanggraph) },
  { id: 'crewai', name: 'CrewAI', kicker: 'Multi-agent crews', desc: 'Multi-agent orchestration alongside LangGraph and AutoGen.', layer: 'agents', logo: icon(siCrewai) },

  // Models & data
  { id: 'pytorch', name: 'PyTorch', kicker: 'Deep learning', desc: 'Neural networks and PEFT LoRA / QLoRA fine-tuning.', layer: 'models', logo: icon(siPytorch) },
  { id: 'huggingface', name: 'Hugging Face', kicker: 'Open models', desc: 'Open-weight models, Hugging Face APIs and TGI serving.', layer: 'models', logo: icon(siHuggingface) },
  { id: 'python', name: 'Python', kicker: 'Data engineering', desc: 'Data pipelines and predictive models with Python, SQL, Spark and Airflow.', layer: 'models', logo: icon(siPython) },

  // Apps & APIs
  { id: 'fastapi', name: 'FastAPI', kicker: 'Model & agent APIs', desc: 'Production APIs that serve agents and models.', layer: 'apps', logo: icon(siFastapi) },
  { id: 'nextjs', name: 'Next.js', kicker: 'AI product frontends', desc: 'React & Next.js 15 frontends for AI products.', layer: 'apps', logo: icon(siNextdotjs) },
  { id: 'docker', name: 'Docker', kicker: 'Containers', desc: 'Docker microservices for shipping to the cloud.', layer: 'apps', logo: icon(siDocker) },
];

/** Renders a tech logo at the given pixel size. */
export const TechLogo: React.FC<{ tech: Tech; size?: number; className?: string }> = ({ tech, size = 28, className }) =>
  tech.logo.kind === 'img' ? (
    <img
      src={tech.logo.src}
      alt=""
      aria-hidden="true"
      className={className}
      style={{ height: size, width: 'auto', maxWidth: size * 2.4, objectFit: 'contain' }}
      loading="lazy"
      draggable={false}
    />
  ) : (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className={className}>
      <path d={tech.logo.path} fill={`#${tech.logo.hex}`} />
    </svg>
  );
