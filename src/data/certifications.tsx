/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - third-party certification pathways.
 * Names, levels and exam codes checked against the providers' official pages
 * (Nov 2026). These certifications are awarded by the providers themselves;
 * TopQ Academy offers preparation pathways only.
 *
 * Notes: Microsoft retired AI-102 (Azure AI Engineer Associate) on 30 Jun 2026;
 * its successor is AI-103 (Azure AI Apps and Agents Developer Associate).
 * Azure AI Fundamentals is now earned through AI-901. AWS ML Engineer –
 * Associate is MLA-C01 (an updated MLA-C02 is in beta).
 */

import React from 'react';
import { siNvidia } from 'simple-icons';

export type ProviderId = 'aws' | 'microsoft' | 'google' | 'nvidia';

export interface Provider {
  id: ProviderId;
  name: string;
  logo: { kind: 'img'; src: string } | { kind: 'svg'; path: string; hex: string };
}

export interface Certification {
  provider: ProviderId;
  name: string;
  level: 'Foundational' | 'Fundamentals' | 'Associate' | 'Professional';
  code?: string;
  desc: string;
}

export const PROVIDERS: Provider[] = [
  { id: 'aws', name: 'Amazon Web Services', logo: { kind: 'img', src: '/assets/logos/aws.png' } },
  { id: 'microsoft', name: 'Microsoft', logo: { kind: 'img', src: '/assets/logos/azure.png' } },
  { id: 'google', name: 'Google Cloud', logo: { kind: 'img', src: '/assets/logos/gcp.png' } },
  { id: 'nvidia', name: 'NVIDIA', logo: { kind: 'svg', path: siNvidia.path, hex: siNvidia.hex } },
];

/** One flagship AI certification per provider, shown together as a single set. */
export const CERTIFICATIONS: Certification[] = [
  { provider: 'aws', name: 'AWS Certified Machine Learning Engineer – Associate', level: 'Associate', code: 'MLA-C01', desc: 'Implement ML workloads in production and operationalise them.' },
  { provider: 'microsoft', name: 'Microsoft Certified: Azure AI Apps and Agents Developer Associate', level: 'Associate', code: 'AI-103', desc: 'Design, build and deploy AI apps and agents with Python and Microsoft Foundry.' },
  { provider: 'google', name: 'Google Cloud Certified Professional Machine Learning Engineer', level: 'Professional', desc: 'Build, evaluate and productionise ML models on Google Cloud.' },
  { provider: 'nvidia', name: 'NVIDIA-Certified Associate: Generative AI LLMs', level: 'Associate', code: 'NCA-GENL', desc: 'Foundations of developing and deploying LLM applications with NVIDIA tools.' },
];

export const ProviderLogo: React.FC<{ provider: Provider; height?: number }> = ({ provider, height = 24 }) =>
  provider.logo.kind === 'img' ? (
    <img
      src={provider.logo.src}
      alt={`${provider.name} logo`}
      style={{ height, width: 'auto', maxWidth: height * 3.2, objectFit: 'contain' }}
      loading="lazy"
      draggable={false}
    />
  ) : (
    <svg viewBox="0 0 24 24" width={height} height={height} role="img" aria-label={`${provider.name} logo`}>
      <path d={provider.logo.path} fill={`#${provider.logo.hex}`} />
    </svg>
  );
