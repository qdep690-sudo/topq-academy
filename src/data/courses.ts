/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TOPq Academy - course landing pages (/courses/<slug>)
 * Plain data (no JSX/React) so the build-time prerender script can import it.
 *
 * CONTENT RULES
 *  - Only verified facts. Every value below is copied from copy already on
 *    the site (pathway cards, GenAI page, FAQ, hero roles). Nothing invented.
 *  - Empty arrays = content still needed from the academy. They show as
 *    "Content needed" boxes on the dev server (npm run dev).
 *  - `published: false` keeps a page out of production entirely (404, not in
 *    the sitemap, noindex). Flip to true once every section is filled in:
 *    the build refuses to publish a course with an empty section, so thin
 *    pages can never go live by accident.
 *
 * /genai (Generative AI programs) is a separate, existing page; the
 * generative-ai-agents course page below links to it and does not replace it.
 */

import type { OgImage } from './ogImage.ts';

export interface CourseFaq {
  q: string;
  a: string;
}

export interface Course {
  slug: string;
  /** Pathway name exactly as on the site (also pre-fills the enquiry form). */
  pathway: string;
  /** H1, two lines like the other page heroes. */
  titleLine1: string;
  titleLine2: string;
  /** Breadcrumb / link label. */
  shortName: string;
  published: boolean;
  seoTitle: string;
  seoDescription: string;
  /** Primary keywords this page targets (for reference; not output as meta keywords). */
  targets: string[];
  /** Page-specific social preview image; omit to use the site default (src/seo/routes.ts). */
  ogImage?: OgImage;
  mode: string;
  /** e.g. "12 weeks (3 months)" - leave empty until confirmed. */
  duration: string;
  overview: string[];
  curriculum: { title: string; topics: string[] }[];
  technologies: string[];
  projects: string[];
  careers: string[];
  faqs: CourseFaq[];
}

/** Verified on the site: offline batches in Saraswathipuram, Mysore, or live online batches. */
const MODE = 'Online & Mysore Campus';
const MODE_FAQ: CourseFaq = {
  q: 'Are the batches conducted online or in-person at the Mysore campus?',
  a: 'Both options are available. You can join offline batches at our campus in Saraswathipuram, Mysore, or join live interactive online batches.',
};

/** Confirmed by the academy (20 Nov 2026): 12 weeks (3 months) for all three pathways. */
const DURATION = '12 weeks (3 months)';
/** Same duration as ISO 8601, for Course structured data. */
export const DURATION_ISO = 'P12W';

/** Module list as supplied by the academy: one title per module, no sub-topics yet. */
const modules = (titles: string[]) => titles.map((title) => ({ title, topics: [] as string[] }));

/*
 * CONTENT (Nov 2026): curriculum, tools, projects and FAQ questions were
 * supplied by the academy and confirmed against the syllabus on 20 Nov 2026,
 * so all three pages are published. FAQ answers only restate that outline.
 * No placement statistics, hiring-partner numbers or accreditation claims here.
 */
export const COURSES: Course[] = [
  {
    slug: 'generative-ai-agents',
    pathway: 'GenAI & Agents',
    titleLine1: 'Generative AI & AI Agents',
    titleLine2: 'Course in Mysuru',
    shortName: 'Generative AI & Agents',
    published: true,
    seoTitle: 'Generative AI, LLM & RAG Course in Mysore | TOPq Academy',
    seoDescription:
      'Hands-on GenAI courses in Mysore (Mysuru) & online: master LLM APIs, prompt engineering, RAG, vector databases, and AI agents with real-world projects.',
    targets: ['Generative AI courses in Mysore', 'GenAI courses in Mysore', 'LLM and RAG training in Mysore', 'AI Agents training in Mysore'],
    mode: MODE,
    duration: DURATION,
    overview: [
      'Go from the fundamentals of large language models to retrieval-augmented generation, AI agents and multi-agent workflow automation, building and deploying practical Generative AI applications along the way.',
    ],
    curriculum: modules([
      'Introduction to Generative AI and Large Language Models',
      'Prompt Engineering and LLM APIs',
      'Retrieval-Augmented Generation (RAG)',
      'Vector Databases and Knowledge-Base Integration',
      'AI Agents, Tool Calling and Memory',
      'Multi-Agent Systems and Workflow Automation',
      'Deployment and Practical Applications',
    ]),
    technologies: ['Python', 'OpenAI APIs', 'LangChain', 'Vector databases', 'AWS Bedrock'],
    projects: [
      'AI-powered document question-answering system',
      'RAG-based knowledge assistant',
      'AI agent for automated workflows',
    ],
    careers: ['Generative AI Engineer', 'AI Agent Developer'],
    faqs: [
      {
        q: 'Do I need prior AI knowledge?',
        a: 'The pathway opens with an introduction to Generative AI and large language models before moving on to prompt engineering and LLM APIs. Talk to our counsellors about your background and they will tell you whether this pathway is the right starting point.',
      },
      {
        q: 'Will I build real-world Generative AI projects?',
        a: 'Yes. You build projects such as an AI-powered document question-answering system, a RAG-based knowledge assistant and an AI agent that automates workflows.',
      },
      {
        q: 'Will the course cover RAG and AI agents?',
        a: 'Yes. The curriculum covers retrieval-augmented generation, vector databases and knowledge-base integration, AI agents with tool calling and memory, and multi-agent systems for workflow automation.',
      },
      MODE_FAQ,
    ],
  },
  {
    slug: 'ai-ml-engineering',
    pathway: 'AI & ML Engineer',
    titleLine1: 'AI & Machine Learning',
    titleLine2: 'Engineering Course in Mysore',
    shortName: 'AI & ML Engineering',
    published: true,
    seoTitle: 'AI and Machine Learning Course in Mysore | TOPq Academy',
    seoDescription:
      'Job-oriented AI and Machine Learning courses in Mysore & online: Python, statistics, deep learning, MLOps pipelines, model evaluation and cloud deployment.',
    targets: ['AI and Machine Learning courses in Mysore', 'Artificial Intelligence courses in Mysore', 'AI certification courses in Mysore'],
    mode: MODE,
    duration: DURATION,
    overview: [
      'Train, deploy, and monitor machine learning models end to end, with MLOps pipelines, model serving, and production-grade evaluation.',
    ],
    curriculum: modules([
      'Python Programming for AI',
      'Mathematics and Statistics Fundamentals',
      'Data Preprocessing and Feature Engineering',
      'Supervised and Unsupervised Learning',
      'Model Training and Evaluation',
      'Deep Learning and Neural Networks',
      'Model Deployment and Practical Applications',
    ]),
    technologies: ['Python', 'NumPy', 'Pandas', 'Scikit-learn', 'TensorFlow or PyTorch', 'Jupyter Notebook'],
    projects: ['Predictive analytics system', 'Customer churn prediction', 'Image classification application'],
    careers: ['AI Engineer', 'ML Engineer'],
    faqs: [
      {
        q: 'Is Python required before joining?',
        a: 'The pathway begins with a Python programming for AI module. Talk to our counsellors about your current experience and they will advise you on how to prepare.',
      },
      {
        q: 'Will I learn machine learning from fundamentals?',
        a: 'Yes. You start with mathematics and statistics fundamentals and data preprocessing, then move through supervised and unsupervised learning, model training and evaluation, and deep learning.',
      },
      {
        q: 'Will I build and deploy ML models?',
        a: 'Yes. You train and evaluate models in projects such as a predictive analytics system, customer churn prediction and an image classification application, and the final module covers model deployment.',
      },
      MODE_FAQ,
    ],
  },
  {
    slug: 'data-science-data-engineering',
    pathway: 'Data Science & Data Engineer',
    titleLine1: 'Data Science & Data Engineering',
    titleLine2: 'Training in Mysore',
    shortName: 'Data Science & Data Engineering',
    published: true,
    seoTitle: 'Data Science & Data Engineering in Mysore | TOPq Academy',
    seoDescription:
      'Data Science training institute in Mysore & online with Data Engineering: Python, SQL, ETL pipelines, Spark, Airflow, data warehousing and BI dashboards.',
    targets: ['Data Science training institute in Mysore', 'Data Engineering courses in Mysore'],
    mode: MODE,
    duration: DURATION,
    overview: [
      'Build data pipelines and warehouses, then turn them into predictive models and analytics with Python, SQL, Spark, and Airflow.',
    ],
    curriculum: modules([
      'Python for Data Analysis',
      'SQL and Database Fundamentals',
      'Data Cleaning and Transformation',
      'Exploratory Data Analysis',
      'Data Visualization and Dashboards',
      'ETL and Data Pipeline Fundamentals',
      'Data Warehousing and Cloud Data Concepts',
    ]),
    // Apache Airflow is not in the academy's tool list but is named in the site's pathway card.
    technologies: ['Python', 'SQL', 'Pandas', 'Power BI', 'PostgreSQL', 'Apache Spark', 'Apache Airflow'],
    projects: [
      'End-to-end data analytics dashboard',
      'ETL pipeline for business data',
      'Sales and customer analytics project',
    ],
    careers: ['Data Scientist', 'Data Engineer'],
    faqs: [
      {
        q: 'What is the difference between Data Science and Data Engineering?',
        a: 'Data engineering builds the pipelines and warehouses that collect, clean and store data; data science analyses that data to find insights and build models. This pathway covers both, from SQL, ETL pipelines and data warehousing to exploratory analysis, visualization and dashboards.',
      },
      {
        q: 'Do I need programming experience?',
        a: 'The pathway starts with Python for data analysis and SQL and database fundamentals. Talk to our counsellors about your background and they will advise you on how to prepare.',
      },
      {
        q: 'Will I work with databases and real-world datasets?',
        a: 'You work with SQL and PostgreSQL databases and build projects such as an end-to-end data analytics dashboard, an ETL pipeline for business data and a sales and customer analytics project.',
      },
      MODE_FAQ,
    ],
  },
];

/** Sections every published course must have filled in. */
export function missingSections(c: Course): string[] {
  const missing: string[] = [];
  if (!c.duration) missing.push('duration');
  if (c.overview.length === 0) missing.push('overview');
  if (c.curriculum.length === 0) missing.push('curriculum');
  if (c.technologies.length === 0) missing.push('technologies');
  if (c.projects.length === 0) missing.push('projects');
  if (c.careers.length === 0) missing.push('careers');
  if (c.faqs.length < 3) missing.push('faqs (at least 3)');
  return missing;
}

export const coursePath = (c: Course) => `/courses/${c.slug}`;
/** Descriptive anchor text for links to a course page (pathway cards, prerendered HTML). */
export const courseLinkText = (c: Course) => `${c.shortName} course details`;
export const findCourse = (path: string) => COURSES.find((c) => coursePath(c) === path);
