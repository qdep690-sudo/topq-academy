/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - certification showcase.
 * Sample certificate artwork (one per provider) shown in the Certifications
 * section. These certifications are awarded by the providers themselves;
 * TopQ Academy offers preparation pathways only.
 *
 * Images live in /public/assets/certificates (WebP, trimmed, max 1000px).
 */

export interface Certification {
  provider: string;
  name: string;
  src: string;
  /** intrinsic pixel size, so the browser reserves the right box before load */
  width: number;
  height: number;
}

export const CERTIFICATIONS: Certification[] = [
  { provider: 'Anthropic', name: 'Claude Certified Architect – Professional', src: '/assets/certificates/anthropic-claude-architect.webp', width: 819, height: 600 },
  { provider: 'Microsoft', name: 'Microsoft Azure Fundamentals', src: '/assets/certificates/microsoft-azure-fundamentals.webp', width: 853, height: 600 },
  { provider: 'Google Cloud', name: 'Google Cloud Fundamentals: Core Infrastructure', src: '/assets/certificates/google-cloud-fundamentals.webp', width: 853, height: 600 },
  { provider: 'NVIDIA', name: 'Jetson AI Specialist', src: '/assets/certificates/nvidia-jetson-ai-specialist.webp', width: 462, height: 600 },
  { provider: 'Amazon Web Services', name: 'AWS Certified Cloud Practitioner', src: '/assets/certificates/aws-cloud-practitioner.webp', width: 462, height: 600 },
];
