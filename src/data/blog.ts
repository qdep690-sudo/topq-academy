/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * TopQ Academy - blog / career guides (/blog, /blog/<slug>)
 * Plain data (no JSX/React) so the build-time prerender script can import it.
 *
 * CONTENT RULES
 *  - Educational, evergreen articles. No placement percentages, salary
 *    figures, hiring-partner counts or accreditation claims in posts: those
 *    live on the placement pages, where they are maintained.
 *  - Each post links to the pathway it relates to (`relatedCourse`), which is
 *    how the blog sends search visitors to the course pages.
 *  - `published: false` keeps a post out of production (404, not in the
 *    sitemap, noindex). Drafts are visible on the dev server only.
 *  - To add a post: copy an entry, give it a new slug, set both dates
 *    (ISO yyyy-mm-dd), and put it at the top of the list (newest first).
 *    When you edit a published post substantially, update `dateModified`.
 */

import type { OgImage } from './ogImage.ts';

export interface BlogSection {
  heading: string;
  paragraphs?: string[];
  items?: string[];
}

/** Phase 4 topic clusters. */
export type BlogCluster = 'genai' | 'ml' | 'data' | 'careers' | 'projects';

export interface BlogPost {
  slug: string;
  published: boolean;
  /** ISO dates (yyyy-mm-dd). */
  datePublished: string;
  dateModified: string;
  /** H1 / card title. */
  title: string;
  /** Short label for breadcrumbs. */
  shortName: string;
  seoTitle: string;
  /** Meta description, ~150 characters. */
  seoDescription: string;
  /** One or two sentences shown on the blog index and under the H1. */
  excerpt: string;
  category: string;
  /** Slug of the related course in src/data/courses.ts. */
  relatedCourse: string;
  /** Topic cluster (drives "More Guides" and the guides shown on course pages). */
  cluster: BlogCluster;
  /** The search phrase this post is written for (reference only, not output). */
  primaryKeyword: string;
  sections: BlogSection[];
  /** Page-specific social preview image; omit to use the site default (src/seo/routes.ts). */
  ogImage?: OgImage;
}

export const BLOG_INDEX = {
  path: '/blog',
  titleLine1: 'Blog &',
  titleLine2: 'Career Guides',
  shortName: 'Blog',
  seoTitle: 'Blog: AI, ML & Data Career Guides | TopQ Academy',
  seoDescription:
    'Practical guides from TopQ Academy on Generative AI, AI agents, machine learning, data science and data engineering careers: roadmaps, skills and tools.',
  intro:
    'Practical, no-hype guides on Generative AI, AI agents, machine learning and data careers: what the roles involve, which skills matter and how to get started.',
};

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'how-to-become-a-generative-ai-engineer',
    cluster: 'genai',
    primaryKeyword: 'how to become a generative AI engineer',
    published: true,
    datePublished: '2026-11-21',
    dateModified: '2026-11-21',
    title: 'How to Become a Generative AI Engineer: A Practical Roadmap',
    shortName: 'Generative AI Engineer Roadmap',
    seoTitle: 'How to Become a Generative AI Engineer: Roadmap | TopQ Academy',
    seoDescription:
      'A step-by-step roadmap to becoming a Generative AI engineer: Python, LLM APIs, prompt engineering, RAG, vector databases, AI agents and deployment.',
    excerpt:
      'Generative AI engineering is less about training giant models and more about building reliable applications on top of them. Here is the order in which to learn the skills.',
    category: 'Generative AI',
    relatedCourse: 'generative-ai-agents',
    sections: [
      {
        heading: 'What a Generative AI engineer actually does',
        paragraphs: [
          'A Generative AI engineer builds software that uses large language models (LLMs) to do useful work: answering questions over company documents, drafting and summarising text, extracting data from files, or running multi-step tasks as an AI agent.',
          'Very few engineers train foundation models from scratch. The day-to-day job is choosing a model, connecting it to the right data and tools, controlling its output, measuring its quality and running it in production at a sensible cost. It is software engineering with a new, probabilistic component in the middle.',
        ],
      },
      {
        heading: 'Step 1: Get comfortable with Python',
        paragraphs: [
          'Almost every Generative AI library and model API has a first-class Python client. You do not need to be an expert, but you should be able to write functions and classes, work with JSON, call REST APIs, handle errors and manage packages in a virtual environment.',
        ],
      },
      {
        heading: 'Step 2: Understand how LLMs behave',
        paragraphs: [
          'You do not need the full mathematics, but you should understand the ideas that affect your application: tokens and context windows, temperature and sampling, why models hallucinate, and the trade-offs between large hosted models and smaller open models.',
        ],
      },
      {
        heading: 'Step 3: Prompt engineering and LLM APIs',
        paragraphs: [
          'Prompting is where most projects start. Learn to write clear system instructions, give examples (few-shot prompting), ask for structured output such as JSON, and break a hard task into smaller steps. Then learn the API side: streaming responses, handling rate limits and retries, and tracking token usage so you know what each request costs.',
        ],
      },
      {
        heading: 'Step 4: Retrieval-Augmented Generation (RAG)',
        paragraphs: [
          'An LLM only knows what it was trained on. RAG lets it answer from your own documents: you split the documents into chunks, turn each chunk into an embedding, store the embeddings in a vector database, and at question time retrieve the most relevant chunks and pass them to the model.',
          'Most real business applications of Generative AI are some form of RAG, so this is the skill to spend the most time on. Learn chunking strategies, embedding models, similarity search, re-ranking and how to make the model cite its sources.',
        ],
      },
      {
        heading: 'Step 5: AI agents and tool calling',
        paragraphs: [
          'An AI agent is an LLM that can decide to call tools (a search, a database query, an internal API) and use the results to finish a task. Learn function calling, how agents keep memory across steps, and frameworks such as LangChain and LangGraph that structure multi-step and multi-agent workflows. Our guide to AI agents covers this in more detail.',
        ],
      },
      {
        heading: 'Step 6: Evaluation, safety and deployment',
        paragraphs: ['This is what separates a demo from a product. Learn to:'],
        items: [
          'Build a small test set of questions and expected answers, and measure quality every time you change a prompt or model.',
          'Defend against prompt injection and keep sensitive data out of prompts and logs.',
          'Deploy behind an API, with logging, monitoring and cost limits.',
          'Use managed cloud platforms such as AWS Bedrock when an organisation needs models inside its own cloud account.',
        ],
      },
      {
        heading: 'Step 7: Build a portfolio of projects',
        paragraphs: [
          'Employers want to see working systems. Three projects that cover the core skills: a document question-answering system, a RAG-based knowledge assistant for a specific domain, and an AI agent that automates a multi-step workflow. Put each on GitHub with a clear README, a short demo video and notes on how you measured quality.',
        ],
      },
      {
        heading: 'Learning with TopQ Academy',
        paragraphs: [
          'The TopQ Academy Generative AI & AI Agents pathway follows this roadmap over 12 weeks, from LLM fundamentals and prompt engineering to RAG, vector databases, AI agents, multi-agent workflows and deployment, with the three projects above built along the way. Batches run online and at our Mysore campus.',
        ],
      },
    ],
  },
  {
    slug: 'what-are-ai-agents',
    cluster: 'genai',
    primaryKeyword: 'what are AI agents',
    published: true,
    datePublished: '2026-11-21',
    dateModified: '2026-11-21',
    title: 'What Are AI Agents? A Beginner’s Guide to Tool Calling, Memory and Multi-Agent Systems',
    shortName: 'What Are AI Agents?',
    seoTitle: 'What Are AI Agents? A Beginner’s Guide | TopQ Academy',
    seoDescription:
      'AI agents explained simply: how LLMs use tool calling, memory and planning to complete tasks, when to use multi-agent systems, and how to start building one.',
    excerpt:
      'A chatbot answers. An agent acts. Here is how AI agents work, what they are good at and where they still go wrong.',
    category: 'AI Agents',
    relatedCourse: 'generative-ai-agents',
    sections: [
      {
        heading: 'From chatbot to agent',
        paragraphs: [
          'A plain LLM takes text in and gives text out. An AI agent wraps the model in a loop: the model looks at the goal, decides on an action, calls a tool, reads the result and decides what to do next, until the task is done or it needs a human.',
          'That loop is what lets an agent book a meeting, look up an order, query a database or file a support ticket instead of only describing how you could.',
        ],
      },
      {
        heading: 'The building blocks of an agent',
        items: [
          'The model: the LLM that reasons about the task and chooses the next step.',
          'Tools: functions the agent is allowed to call, each described with a name, a purpose and its inputs (for example search_orders or send_email).',
          'Memory: the conversation so far, plus any longer-term facts the agent should remember between sessions, often stored in a vector database.',
          'Instructions and guardrails: what the agent is for, what it must never do and when it must hand over to a person.',
          'The orchestration loop: the code that runs the model, executes the tools it picks and feeds the results back.',
        ],
      },
      {
        heading: 'How tool calling works',
        paragraphs: [
          'Modern LLM APIs let you pass a list of tool definitions with each request. When the model decides a tool is needed, it returns a structured request such as "call get_weather with city = Mysore" instead of a normal reply. Your code runs the function and sends the result back, and the model continues.',
          'The model never runs code itself. Your application stays in control of what is executed, which is where permission checks, input validation and logging belong.',
        ],
      },
      {
        heading: 'When one agent is not enough: multi-agent systems',
        paragraphs: [
          'For larger workflows, teams often split the work between several specialised agents: a researcher that gathers information, a writer that drafts, a reviewer that checks the result. A coordinating agent or a fixed workflow passes work between them.',
          'Frameworks such as LangGraph model this as a graph of steps with shared state, which makes complex flows easier to test, retry and debug. Protocols such as the Model Context Protocol (MCP) give agents a standard way to connect to tools and data sources.',
        ],
      },
      {
        heading: 'Where agents still go wrong',
        paragraphs: ['Agents are powerful but not magic. Common problems:'],
        items: [
          'Choosing the wrong tool, or calling the right one with the wrong inputs.',
          'Getting stuck in loops, which wastes time and money.',
          'Prompt injection: instructions hidden in a web page or document that try to hijack the agent.',
          'Taking an irreversible action without confirmation.',
        ],
      },
      {
        heading: 'Good practice when building agents',
        items: [
          'Start with the simplest design that works: a single agent with a few well-described tools.',
          'Limit the number of steps and the actions an agent can take without approval.',
          'Log every tool call so you can see why the agent did what it did.',
          'Test against a fixed set of tasks every time you change a prompt, tool or model.',
        ],
      },
      {
        heading: 'Learn to build agents',
        paragraphs: [
          'AI agents, tool calling and memory, followed by multi-agent systems and workflow automation, are core modules of the TopQ Academy Generative AI & AI Agents pathway. You build an agent that automates a real workflow as one of the course projects, online or at our Mysore campus.',
        ],
      },
    ],
  },
  {
    slug: 'ai-engineer-vs-ml-engineer-vs-data-scientist',
    cluster: 'careers',
    primaryKeyword: 'AI engineer vs ML engineer vs data scientist',
    published: true,
    datePublished: '2026-11-21',
    dateModified: '2026-11-21',
    title: 'AI Engineer vs ML Engineer vs Data Scientist: Which Career Is Right for You?',
    shortName: 'AI vs ML Engineer vs Data Scientist',
    seoTitle: 'AI Engineer vs ML Engineer vs Data Scientist | TopQ Academy',
    seoDescription:
      'Compare AI engineer, machine learning engineer and data scientist roles: what each does day to day, the skills and tools they use, and how to choose your path.',
    excerpt:
      'The three job titles overlap, but the day-to-day work is quite different. A plain-language comparison to help you pick a direction.',
    category: 'Careers',
    relatedCourse: 'ai-ml-engineering',
    sections: [
      {
        heading: 'Why the titles are confusing',
        paragraphs: [
          'Companies use these titles differently, and in a small team one person may do all three jobs. Still, each role has a clear centre of gravity. Knowing it helps you choose what to learn first and read job descriptions more accurately.',
        ],
      },
      {
        heading: 'Data scientist: turning data into decisions',
        paragraphs: [
          'A data scientist answers business questions with data. Typical work: cleaning and exploring datasets, statistical analysis, building predictive models, designing experiments and explaining results to non-technical colleagues with charts and dashboards.',
        ],
        items: [
          'Core skills: Python or R, SQL, statistics, data visualisation, classical machine learning, communication.',
          'Typical tools: pandas, NumPy, scikit-learn, Jupyter, BI dashboards.',
          'You will enjoy it if you like asking questions, finding patterns and telling the story behind the numbers.',
        ],
      },
      {
        heading: 'Machine learning engineer: models in production',
        paragraphs: [
          'An ML engineer takes models from a notebook to a dependable production system. Typical work: building training pipelines, tuning and evaluating models, serving them behind APIs, monitoring for drift, and retraining as data changes.',
        ],
        items: [
          'Core skills: strong Python, machine learning and deep learning, software engineering, cloud and MLOps.',
          'Typical tools: scikit-learn, TensorFlow or PyTorch, Docker, cloud ML services, experiment tracking.',
          'You will enjoy it if you like both the modelling and the engineering needed to make it reliable at scale.',
        ],
      },
      {
        heading: 'AI engineer: building applications on top of models',
        paragraphs: [
          'AI engineer is the newest of the three titles and usually means building products with pre-trained models, especially large language models. Typical work: RAG systems, AI agents, prompt and output design, evaluation, and integrating AI features into existing software.',
        ],
        items: [
          'Core skills: Python, APIs and backend development, LLMs, prompt engineering, RAG, vector databases, agent frameworks.',
          'Typical tools: LLM APIs, LangChain or LangGraph, vector databases, cloud AI platforms such as AWS Bedrock.',
          'You will enjoy it if you like shipping features quickly and working at the boundary between product and AI.',
        ],
      },
      {
        heading: 'How to choose',
        items: [
          'If you come from mathematics, statistics, commerce or analytics and enjoy insight work, start with data science.',
          'If you are a programmer who wants to understand how models are built, trained and deployed, aim for ML engineering.',
          'If you are a developer who wants to build AI products now, start with Generative AI and AI agents.',
          'Whichever you pick, Python, SQL and a solid grasp of how machine learning works are shared foundations, so moving between the roles later is very possible.',
        ],
      },
      {
        heading: 'Pathways at TopQ Academy',
        paragraphs: [
          'TopQ Academy runs a 12-week pathway for each direction: AI & Machine Learning Engineering, Data Science & Data Engineering, and Generative AI & AI Agents. If you are unsure which suits your background, our counsellors can talk it through with you before you enrol.',
        ],
      },
    ],
  },
  {
    slug: 'data-science-vs-data-engineering',
    cluster: 'data',
    primaryKeyword: 'data science vs data engineering',
    published: true,
    datePublished: '2026-11-21',
    dateModified: '2026-11-21',
    title: 'Data Science vs Data Engineering: Skills, Tools and How to Choose',
    shortName: 'Data Science vs Data Engineering',
    seoTitle: 'Data Science vs Data Engineering: How to Choose | TopQ Academy',
    seoDescription:
      'Data science vs data engineering explained: what each role does, the skills and tools involved, how they work together and which one suits your background.',
    excerpt:
      'Data engineers build the pipelines; data scientists use what flows through them. Here is how the two roles differ and why many teams want people who understand both.',
    category: 'Data Careers',
    relatedCourse: 'data-science-data-engineering',
    sections: [
      {
        heading: 'Two halves of the same system',
        paragraphs: [
          'Every data-driven decision depends on two kinds of work. Someone has to collect, clean, store and move the data reliably: that is data engineering. Someone has to analyse it, model it and turn it into answers: that is data science. One without the other does not get very far.',
        ],
      },
      {
        heading: 'What data engineers do',
        paragraphs: [
          'Data engineers design and maintain the infrastructure that makes data usable. They build pipelines that pull data from applications, files and third-party services, transform it into clean, consistent tables, and load it into data warehouses or data lakes on a schedule, with checks that catch problems early.',
        ],
        items: [
          'Core skills: SQL, Python, data modelling, ETL/ELT design, distributed processing, cloud data services.',
          'Typical tools: relational databases, data warehouses, Apache Spark, workflow orchestrators, cloud storage.',
        ],
      },
      {
        heading: 'What data scientists do',
        paragraphs: [
          'Data scientists use that data to answer questions and make predictions: why customers churn, which products sell together, what demand will look like next month. They explore data, test hypotheses, build machine learning models and communicate the results.',
        ],
        items: [
          'Core skills: statistics, Python, SQL, machine learning, data visualisation, communication.',
          'Typical tools: pandas, NumPy, scikit-learn, Jupyter notebooks, dashboards.',
        ],
      },
      {
        heading: 'Where the roles overlap',
        paragraphs: [
          'Both roles write SQL and Python every day, both care about data quality, and both need to understand the business behind the data. In smaller companies one person often covers both, and in larger ones the best data scientists understand pipelines while the best data engineers understand how their data will be modelled.',
        ],
      },
      {
        heading: 'Which one should you choose?',
        items: [
          'Choose data engineering if you enjoy building systems, automating processes and solving reliability and scale problems.',
          'Choose data science if you enjoy statistics, experiments and explaining what the data means.',
          'Not sure yet? Learn the shared foundation first (Python, SQL, data cleaning and analysis), then specialise once you know which tasks you enjoy most.',
        ],
      },
      {
        heading: 'Learn both at TopQ Academy',
        paragraphs: [
          'The TopQ Academy Data Science & Data Engineering pathway covers both sides in 12 weeks: Python, SQL, data cleaning, exploratory analysis and dashboards on one side, ETL pipelines and data warehousing on the other, with projects such as an ETL pipeline for business data and an end-to-end analytics dashboard. Batches run online and at our campus in Saraswathipuram, Mysore.',
        ],
      },
    ],
  },
];

/** Posts that have a page here: published ones everywhere, drafts on the dev server only (caller decides). */
export const blogPath = (p: BlogPost) => `${BLOG_INDEX.path}/${p.slug}`;
export const findBlogPost = (path: string) => BLOG_POSTS.find((p) => blogPath(p) === path);
export const publishedPosts = () => BLOG_POSTS.filter((p) => p.published);

/** "21 November 2026" from an ISO date, independent of the visitor's locale/time zone. */
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const formatDate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
};

/** Rough reading time at ~200 words per minute. */
export const readingMinutes = (p: BlogPost) => {
  const words = p.sections
    .flatMap((s) => [s.heading, ...(s.paragraphs ?? []), ...(s.items ?? [])])
    .join(' ')
    .split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
};

/** Problems that block publishing a post (checked by the prerender script). */
export function blogPostProblems(p: BlogPost): string[] {
  const problems: string[] = [];
  const iso = /^\d{4}-\d{2}-\d{2}$/;
  if (!iso.test(p.datePublished)) problems.push('datePublished must be yyyy-mm-dd');
  if (!iso.test(p.dateModified)) problems.push('dateModified must be yyyy-mm-dd');
  if (p.dateModified < p.datePublished) problems.push('dateModified is before datePublished');
  if (!p.sections.length) problems.push('no sections');
  if (p.seoDescription.length > 170) problems.push(`seoDescription is ${p.seoDescription.length} chars (max 170)`);
  return problems;
}

/**
 * Up to `n` other visible posts, closest topic first: same cluster, then same
 * related course, then the other career comparisons, then newest.
 */
export function relatedPosts(post: BlogPost, visible: BlogPost[], n = 2): BlogPost[] {
  const score = (p: BlogPost) =>
    (p.cluster === post.cluster ? 4 : 0) +
    (p.relatedCourse === post.relatedCourse ? 2 : 0) +
    (/careers/i.test(p.category) && /careers/i.test(post.category) ? 1 : 0);
  return visible
    .filter((p) => p.slug !== post.slug)
    .map((p, i) => ({ p, i, s: score(p) }))
    .sort((a, b) => b.s - a.s || b.p.datePublished.localeCompare(a.p.datePublished) || a.i - b.i)
    .slice(0, n)
    .map((x) => x.p);
}

/** Visible posts that support a course page (its related course). */
export const guidesForCourse = (courseSlug: string, visible: BlogPost[]) => visible.filter((p) => p.relatedCourse === courseSlug);
