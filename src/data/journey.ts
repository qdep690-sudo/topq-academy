/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TOPq Academy - Mountain journey zones
 * Single source of truth for the six ascent zones, used by the MountainBackground
 * scene (milestone cairns + altitude) and the top scroll-progress bar.
 */

export interface AscentZone {
  name: string;
  altitude: number;
}

/** The six altitude zones of the TOPq Academy ascent (base → summit). */
// export const JOURNEY_ZONES: AscentZone[] = [
//   { name: 'Alpine Valley Stream', altitude: 1200 },
//   { name: 'Misty Pine Ridge', altitude: 1990 },
//   { name: 'Steel Crag Pass', altitude: 2710 },
//   { name: 'High Altitude Plateau', altitude: 3360 },
//   { name: 'Glacier Cirque', altitude: 4010 },
//   { name: 'TOPq Academy Summit Pinnacle', altitude: 4800 },
// ];

export interface CourseStep {
  /** Trail anchor index (in MountainBackground) the signpost stands at. */
  point: number;
  name: string;
}

/** Learning steps posted along the trail between the zone cairns (base → summit). */
export const COURSE_STEPS: CourseStep[] = [
  { point: 1, name: 'Python & Data Foundations' },
  { point: 3, name: 'Machine Learning' },
  { point: 5, name: 'Deep Learning & NLP' },
  { point: 7, name: 'Generative AI & LLMs' },
  { point: 9, name: 'RAG & Vector Search' },
  { point: 10, name: 'AI Agents & Agentic AI' },
];

export interface TrailTopic {
  name: string;
  /** Short orange caption under the name. */
  note: string;
}

/** Topics labelled at the six trail cairns (base → summit), beside the course signposts. */
export const TRAIL_TOPICS: TrailTopic[] = [
  { name: 'Git & GitHub', note: 'Version control' },
  { name: 'SQL & Databases', note: 'Data querying' },
  { name: 'Math & Statistics', note: 'ML foundations' },
  { name: 'Prompt Engineering', note: 'LLM workflows' },
  { name: 'Docker & Cloud', note: 'Deployment' },
  { name: 'Capstone Project', note: 'Placement ready' },
];
