/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - learning pathways shown in CourseTracks
 * Plain data (no JSX/React) so the build-time prerender script can import it.
 */

export type PathwayId = 'genai' | 'mlengineer' | 'datascience';

export const PATHWAYS: {
  id: PathwayId;
  index: string;
  name: string;
  desc: string;
}[] = [
  {
    id: 'genai',
    index: '01',
    name: 'GenAI & Agents',
    desc: 'Master real-world Generative AI, autonomous agents with LangGraph, fine-tuning, and enterprise RAG systems with dedicated placement mentorship.',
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

/** Intro beside "Our Learning Pathways" (CourseTracks and the prerendered HTML). */
export const PATHWAYS_INTRO =
  'AI, machine learning, data science and data engineering courses in Mysore and online: industry-aligned curricula that take you from foundational understanding to shipping production architectures.';
