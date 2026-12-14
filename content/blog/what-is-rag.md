---
title: What Is RAG (Retrieval-Augmented Generation)?
short_title: What Is RAG?
seo_title: "What Is RAG? Retrieval-Augmented Generation Explained"
seo_description: Retrieval-augmented generation (RAG) explained: how chunking, embeddings, vector search and grounded prompts let LLMs answer from your own documents accurately.
excerpt: RAG lets a language model answer from your own documents instead of only its training data. Here is how it works step by step, how to build one and how to make it accurate.
category: agentic-ai
tags: [rag, retrieval augmented generation, vector database, embeddings, llm]
primary_keyword: what is RAG
secondary_keywords: [retrieval augmented generation explained, rag pipeline, rag vs fine tuning, vector database rag]
related_course: generative-ai-agents
image_alt: "TOPq Academy cover titled ‘What Is RAG (Retrieval-Augmented Generation)?’, with an orange agent hub linked to surrounding tool nodes"
trending: true
publish_order: 42
published_at: 2026-12-04
---

Ask a general AI assistant about your college's exam rules, your company's leave policy or a product manual published last week, and it will either say it does not know or, worse, invent a plausible answer. Language models only know what was in their training data.

**Retrieval-augmented generation (RAG)** solves this by giving the model the right information at the moment it answers. It is the most widely used pattern in business Generative AI: support assistants, internal knowledge bots, document Q&A, legal and policy search all usually rely on it. This guide explains how RAG works, step by step, how to build a simple version and how to make it accurate.

## What is RAG?

**Retrieval-augmented generation is a technique where, before a language model answers a question, the system retrieves relevant passages from a trusted knowledge source and includes them in the prompt, so the answer is grounded in that information.**

The name describes the steps:

- **Retrieval:** find the most relevant pieces of information for the question.
- **Augmented:** add them to the model's prompt as context.
- **Generation:** the model writes an answer using that context.

The idea was popularised by a 2020 research paper from Facebook AI Research (Lewis et al.), and it has since become a standard building block of LLM applications.

## Why RAG matters

- **Up-to-date answers:** update the documents and the answers change; no model retraining needed.
- **Private knowledge:** the model can use internal documents it was never trained on.
- **Fewer hallucinations:** instructing the model to answer only from retrieved text, and to say when it cannot, makes answers more reliable.
- **Citations:** you can show users which document each answer came from, so they can verify it.
- **Cost-effective:** much cheaper and faster to update than fine-tuning a model.

## How RAG works: the two phases

### Phase 1: Indexing (done in advance)

1. **Load documents:** PDFs, web pages, Word files, database records, support tickets.
2. **Split into chunks:** break each document into passages of a few hundred words, often with some overlap so ideas are not cut in half.
3. **Create embeddings:** an embedding model converts each chunk into a vector (a list of numbers) that represents its meaning. Chunks with similar meaning get similar vectors.
4. **Store:** save the vectors and the original text in a **vector database** such as Chroma, FAISS, pgvector or Pinecone.

### Phase 2: Answering (at question time)

1. **Embed the question** with the same embedding model.
2. **Retrieve** the chunks whose vectors are closest to the question's vector, usually the top 3–10.
3. **Build the prompt:** instructions + retrieved chunks + the question.
4. **Generate:** the LLM writes an answer based on that context, ideally citing the sources.

### A concrete example

A student asks the college assistant: *"Can I take a supplementary exam if I miss the main exam due to illness?"*

- The system embeds the question and searches the indexed exam regulations.
- It retrieves two chunks: the section on supplementary exams and the section on medical certificates.
- The prompt says: "Answer using only the regulations below. If they don't cover the question, say so. Cite the section."
- The model answers with the actual rule and cites "Regulation 7.3", rather than guessing.

## What are embeddings, really?

An embedding places text in a space where **distance reflects meaning**. "How do I reset my password?" and "I forgot my login details" use different words but land close together, so semantic search finds the right help article even without matching keywords. This is what makes RAG better than old keyword search for natural questions.

## Building a simple RAG system

The minimal stack:

- **Python** for the pipeline.
- **A document loader and text splitter**, for example from [LangChain](/blog/what-is-langchain) or LlamaIndex.
- **An embedding model**, from a provider API or an open-source model on Hugging Face.
- **A vector database:** Chroma is easiest for local experiments; pgvector works if you already use PostgreSQL.
- **An LLM** to generate the answer.

The code pattern, regardless of library, is: load → split → embed → store → retrieve → prompt → generate. Our LangChain article shows a [compact example](/blog/what-is-langchain), and our [AI chatbot tutorial](/blog/build-ai-chatbot-python) adds a chat interface on top.

## Making RAG accurate: what actually matters

A basic RAG demo takes an afternoon. A reliable one takes careful engineering. These are the levers that matter most:

### 1. Chunking strategy

Chunks too small lose context; too large dilute relevance and waste tokens. Split along natural boundaries (headings, paragraphs), keep some overlap, and test different sizes on your real questions.

### 2. Retrieval quality

- **Hybrid search:** combine vector search with keyword search (BM25) to catch exact terms such as product codes and section numbers.
- **Re-ranking:** retrieve more candidates, then use a re-ranking model to put the most relevant first.
- **Metadata filters:** restrict search by department, date, document type or user permissions.

### 3. Prompt design

Tell the model to answer only from the context, to admit when information is missing, and to cite sources. See [prompt engineering](/blog/what-is-prompt-engineering).

### 4. Evaluation

Create a test set of real questions with known correct answers and sources. Measure:

- **Retrieval:** did the right chunk appear in the results?
- **Faithfulness:** does the answer stick to the retrieved context?
- **Answer quality:** is it correct, complete and clear?

Change one thing at a time and re-run the tests.

### 5. Security and permissions

A RAG system must never retrieve documents a user is not allowed to see. Apply access control at retrieval time, and treat document content as untrusted (it could contain prompt-injection text).

## RAG vs fine-tuning

| | RAG | Fine-tuning |
| --- | --- | --- |
| What changes | The information given to the model | The model's weights |
| Best for | Facts, documents, frequently changing knowledge | Style, format, specialised behaviour |
| Update speed | Instant: update the documents | Requires retraining |
| Citations | Easy | Not natural |
| Cost | Lower to start | Higher (data preparation, training) |

They are not rivals: some systems fine-tune a model for format and tone, and use RAG for facts.

## Advanced patterns: agentic RAG and GraphRAG

- **Agentic RAG:** instead of one fixed retrieval step, an [AI agent](/blog/what-is-agentic-ai) decides when to search, reformulates queries, searches several sources and checks whether it has enough information before answering.
- **GraphRAG:** builds a knowledge graph of entities and relationships from documents, helping with questions that need connecting information across many documents.

Start with standard RAG; reach for these when evaluation shows specific gaps.

## Career relevance

RAG is one of the most requested Generative AI skills in job descriptions, along with vector databases and LLM APIs. A well-built RAG project, with a clear dataset, an evaluation set and a demo, is one of the best portfolio pieces for Generative AI roles. Our [Generative AI engineer roadmap](/blog/how-to-become-a-generative-ai-engineer) shows where RAG fits in the overall skill path.

## Frequently asked questions

### Does RAG eliminate hallucinations?

It greatly reduces them when retrieval finds the right information and the prompt instructs the model to stay within it, but it does not eliminate them. Evaluation, citations and validation are still needed.

### Do I need a vector database for RAG?

For small experiments you can keep vectors in memory. For real applications with many documents, a vector database (or vector search in your existing database, such as pgvector) is recommended.

### Can RAG work with PDFs, tables and images?

Yes, with the right loaders. Tables and scanned documents need extra care: specialised parsing, OCR or multimodal models. Always check how your documents are being split and indexed.

### Is RAG used with AI agents?

Very often. Retrieval becomes a tool the agent can call when it needs knowledge, alongside other tools like databases and APIs.

## Conclusion

RAG connects language models to the knowledge they lack: your documents, your policies, your latest data. Retrieve the right passages, give them to the model with clear instructions, and measure the results. Mastering chunking, retrieval, prompting and evaluation is what turns a RAG demo into a system people trust.

**Build production-style RAG systems with guidance.** TOPq Academy's [Generative AI & AI Agents course](/courses/generative-ai-agents) at our Mysore campus and live online includes dedicated modules on RAG and vector databases, with a RAG-based knowledge assistant project. [Contact us](/contact) to learn more.

### References

- Lewis et al., [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks](https://arxiv.org/abs/2005.11401) (2020).
- [OWASP Top 10 for LLM Applications](https://owasp.org/www-project-top-10-for-large-language-model-applications/)
