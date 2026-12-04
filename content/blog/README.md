# TopQ Academy blog content

This folder **is** the blog. Each `<slug>.md` file is one article, published at `/blog/<slug>`. There is no database: the build reads these files, prerenders every published article and writes the sitemap. To add, edit or remove an article, change the files here and redeploy.

Not read as posts: this README and files starting with `_` (`_categories.json` holds the five categories).

## Workflow

| Task | How |
| --- | --- |
| Preview while writing | `npm run dev`, then open `/blog`; save the file and refresh to see changes |
| Add an article | Create `<slug>.md` with the front matter below, then generate its cover |
| Generate branded covers (all, or named slugs) | `node --experimental-strip-types scripts/blog-covers.ts [slug ...]` |
| Hide an article without deleting it | Add `draft: true` to its front matter |
| Schedule an article | Set a future `published_at`; it appears in the first build after that date |
| Publish | `npm run build` succeeds, then deploy as usual |

The build fails (on purpose) when a published post has a problem: a meta description outside 70–170 characters, an SEO title over 70 characters, a missing ALT text, a `# ` heading in the body (the title is the only H1), a duplicate SEO title, description or primary keyword, or an internal link to a page that does not exist.

## Front matter

```yaml
title: Full article title (the H1)
short_title: Short label for breadcrumbs and cards
seo_title: Title tag, at most ~65 characters
seo_description: Meta description, aim for 120–160 characters
excerpt: One or two sentences shown under the title and on cards
category: generative-ai | agentic-ai | ai-careers | data-science | ai-courses
tags: [tag one, tag two]
primary_keyword: one unique search intent per article
secondary_keywords: [related phrases]
related_course: generative-ai-agents | ai-ml-engineering | data-science-data-engineering
image_alt: Describe the cover, including its title text
featured: true            # optional, one post
trending: true            # optional, about five posts
publish_order: 12         # minutes after 09:00 IST on published_at; orders posts published the same day
published_at: 2026-12-04
updated_at: 2026-12-10    # optional; set when the content materially changes
```

Quote values that contain a colon. Cover images default to `/blog/covers/<slug>.jpg`.

## Editorial rules

- One primary intent per article; check the keyword map below before adding a post, so two articles never target the same query.
- No invented statistics, salaries, placement figures, partnerships or certifications. Cite a primary source in **References** for any external fact (dates, budgets, releases).
- Course facts must match `src/data/courses.ts` (12-week pathways, online and at the Saraswathipuram, Mysuru campus).
- Course pages own "course in Mysore/Mysuru" queries; blog posts stay informational and link to the course page in the closing CTA.
- Every article links to at least two related articles and is linked from at least two.

## Keyword map

### AI & Generative AI (`generative-ai`)

| Slug | Primary keyword | Course CTA | Flags |
| --- | --- | --- | --- |
| ai-automation-for-business | AI automation for business | generative-ai-agents |  |
| ai-in-it-industry-india | AI in IT industry India | generative-ai-agents |  |
| ai-tools-for-engineering-students | AI tools for engineering students | generative-ai-agents |  |
| chatgpt-vs-gemini-vs-claude | chatgpt vs gemini vs claude | generative-ai-agents | trending |
| future-of-ai-in-india | future of AI in India | ai-ml-engineering |  |
| generative-ai-explained | generative AI explained | generative-ai-agents |  |
| large-language-models-explained | large language models explained | generative-ai-agents |  |
| multimodal-ai-explained | multimodal AI | generative-ai-agents |  |
| what-is-artificial-intelligence | what is artificial intelligence | ai-ml-engineering |  |
| what-is-prompt-engineering | what is prompt engineering | generative-ai-agents | trending |

### Agentic AI & AI Agents (`agentic-ai`)

| Slug | Primary keyword | Course CTA | Flags |
| --- | --- | --- | --- |
| agentic-ai-frameworks | agentic AI frameworks | generative-ai-agents |  |
| ai-agents-business-automation | AI agents for business automation | generative-ai-agents |  |
| ai-agents-vs-generative-ai | AI agents vs generative AI | generative-ai-agents |  |
| build-ai-agent-python | build AI agent python | generative-ai-agents | trending |
| build-ai-chatbot-python | build AI chatbot python | generative-ai-agents |  |
| langgraph-explained | langgraph tutorial | generative-ai-agents |  |
| multi-agent-ai-systems | multi-agent AI systems | generative-ai-agents |  |
| what-are-ai-agents | what are AI agents | generative-ai-agents |  |
| what-is-agentic-ai | what is agentic AI | generative-ai-agents | featured |
| what-is-langchain | what is langchain | generative-ai-agents |  |
| what-is-rag | what is RAG | generative-ai-agents | trending |

### AI Careers & Internships (`ai-careers`)

| Slug | Primary keyword | Course CTA | Flags |
| --- | --- | --- | --- |
| ai-career-roadmap-for-freshers | AI career roadmap for freshers | ai-ml-engineering |  |
| ai-engineer-vs-ml-engineer-vs-data-scientist | AI engineer vs ML engineer vs data scientist | ai-ml-engineering |  |
| ai-internship-for-freshers | AI internship for freshers | generative-ai-agents |  |
| ai-interview-questions-for-freshers | AI interview questions for freshers | ai-ml-engineering |  |
| ai-jobs-in-india | AI jobs in India | ai-ml-engineering | trending |
| ai-portfolio-for-freshers | AI portfolio for freshers | generative-ai-agents |  |
| first-it-job-without-experience | first IT job without experience | data-science-data-engineering |  |
| how-to-become-a-generative-ai-engineer | how to become a generative AI engineer | generative-ai-agents |  |
| how-to-become-an-ai-engineer | how to become an AI engineer | ai-ml-engineering |  |
| is-ai-a-good-career | is AI a good career | ai-ml-engineering |  |
| python-vs-machine-learning-vs-generative-ai | python vs machine learning vs generative AI | ai-ml-engineering |  |
| skills-for-ai-jobs | skills required for AI jobs | generative-ai-agents |  |

### ML, Data Science & Data Engineering (`data-science`)

| Slug | Primary keyword | Course CTA | Flags |
| --- | --- | --- | --- |
| ai-vs-machine-learning-vs-deep-learning | AI vs machine learning vs deep learning | ai-ml-engineering |  |
| build-first-machine-learning-model-python | build first machine learning model python | ai-ml-engineering |  |
| data-science-roadmap | data science roadmap | data-science-data-engineering |  |
| data-science-vs-data-engineering | data science vs data analytics vs data engineering | data-science-data-engineering |  |
| machine-learning-in-healthcare-and-finance | machine learning in healthcare and finance | ai-ml-engineering |  |
| machine-learning-projects-for-students | machine learning projects for students | ai-ml-engineering |  |
| python-for-ai-and-machine-learning | python for AI and machine learning | ai-ml-engineering |  |
| sql-for-data-science | SQL for data science | data-science-data-engineering |  |
| what-is-data-engineering | what is data engineering | data-science-data-engineering |  |
| what-is-machine-learning | what is machine learning | ai-ml-engineering |  |

### AI Courses & Training (`ai-courses`)

| Slug | Primary keyword | Course CTA | Flags |
| --- | --- | --- | --- |
| 6-month-ai-learning-roadmap | 6-month AI learning roadmap | ai-ml-engineering |  |
| ai-ml-course-after-engineering | AI and machine learning course after engineering | ai-ml-engineering |  |
| ai-projects-vs-certificates | AI projects vs certificates | generative-ai-agents |  |
| ai-training-institute-karnataka | AI training institute in Karnataka | data-science-data-engineering |  |
| generative-ai-course-mysore-beginners | generative AI course for beginners | generative-ai-agents |  |
| how-to-choose-ai-course-in-mysore | how to choose an AI course in Mysore | ai-ml-engineering |  |
| industry-ready-ai-skills | industry-ready AI skills | generative-ai-agents |  |
| online-vs-offline-ai-training | online vs offline AI training | generative-ai-agents |  |
| prepare-for-ai-internship | how to prepare for an AI internship | ai-ml-engineering |  |
| why-engineering-students-should-learn-generative-ai | why engineering students should learn generative AI | generative-ai-agents |  |
