---
title: What Is LangChain and How Does It Work?
short_title: What Is LangChain?
seo_title: What Is LangChain and How Does It Work? | TopQ Academy
seo_description: What LangChain is and how it works: models, prompts, retrievers, tools and agents, with Python examples of a chain, a RAG pipeline and a create_agent agent.
excerpt: LangChain is an open-source framework for building applications on top of language models. Here is how its building blocks fit together, with short Python examples.
category: agentic-ai
tags: [langchain, python, llm, rag, ai agents]
primary_keyword: what is langchain
secondary_keywords: [langchain tutorial, langchain python, langchain create_agent, langchain rag]
related_course: generative-ai-agents
image_alt: "TopQ Academy cover titled ‘What Is LangChain and How Does It Work?’, with an orange agent hub linked to surrounding tool nodes"
publish_order: 22
published_at: 2026-12-04
---

Calling a language model from Python takes a few lines. Building a real application around it takes much more: prompt templates, connecting to your documents, choosing a vector database, calling tools, keeping conversation history, switching between model providers, tracing what happened when something goes wrong.

**LangChain** exists to handle that surrounding work. It is one of the most widely used open-source frameworks for LLM applications, and it is named in many Generative AI job descriptions. This guide explains what LangChain is, its core building blocks, how a request flows through it, and shows short Python examples you can adapt.

## What is LangChain?

**LangChain is an open-source framework (Python and JavaScript/TypeScript) that provides standard building blocks and integrations for building applications powered by large language models, from simple prompt pipelines to RAG systems and AI agents.**

It was first released in late 2022 and reached a stable **1.0 release in October 2025**, together with its sister library LangGraph. Version 1.0 simplified the framework around a central `create_agent` function for building agents, which runs on LangGraph underneath.

### The LangChain ecosystem

| Component | What it is for |
| --- | --- |
| **LangChain** | High-level building blocks: models, prompts, tools, retrievers, agents |
| **LangGraph** | Lower-level orchestration for stateful, multi-step agent workflows. See [LangGraph explained](/blog/langgraph-explained) |
| **Integrations** | Packages for model providers (OpenAI, Google, Anthropic, AWS and more), vector stores and tools |
| **LangSmith** | A separate platform for tracing, evaluating and monitoring LLM apps |

## Why use LangChain?

- **Provider independence:** switch from one model provider to another with minimal code changes.
- **Ready-made integrations:** document loaders, text splitters, embedding models and vector stores.
- **Standard patterns:** RAG, tool calling and agents follow consistent interfaces.
- **Ecosystem and community:** extensive documentation, examples and answers to common problems.

The trade-off is an extra layer of abstraction. For very simple scripts, calling a provider's SDK directly may be clearer, which is why we recommend [building one agent by hand](/blog/build-ai-agent-python) before learning the framework.

## The core building blocks

### 1. Chat models

A common interface to many LLM providers. You can initialise a model by name and provider:

```python
from langchain.chat_models import init_chat_model

model = init_chat_model("openai:gpt-5-mini")  # swap for any supported provider/model
reply = model.invoke("Explain overfitting in two sentences.")
print(reply.content)
```

### 2. Prompts and messages

Prompts are structured as messages (system, user, assistant). Prompt templates let you insert variables safely and reuse prompts across your app.

### 3. Document loaders and text splitters

Loaders read PDFs, web pages, CSVs and many other sources. Splitters break long documents into chunks sized for embedding and retrieval.

### 4. Embeddings and vector stores

Embedding models turn text chunks into vectors; vector stores (Chroma, FAISS, pgvector, Pinecone and others) store them and find the most similar chunks for a query. This is the foundation of [retrieval-augmented generation](/blog/what-is-rag).

### 5. Retrievers

A retriever is anything that takes a question and returns relevant documents, commonly a vector store search, but also keyword search or hybrids.

### 6. Tools

Tools are functions the model can call. In LangChain, decorating a Python function with `@tool` turns its name, docstring and type hints into a tool description.

### 7. Agents

An agent combines a model, tools and a loop. In LangChain 1.0 you create one with `create_agent`, and extend it with **middleware** for things like summarising long conversations or requiring human approval.

## Example 1: A simple agent with create_agent

```python
from langchain.agents import create_agent
from langchain.tools import tool

@tool
def get_course_duration(course: str) -> str:
    """Return the duration of a TopQ Academy course."""
    return "12 weeks (3 months)"

agent = create_agent(
    model="openai:gpt-5-mini",
    tools=[get_course_duration],
    system_prompt="You answer questions about courses. Use tools for facts.",
)

result = agent.invoke({"messages": [{"role": "user", "content": "How long is the Generative AI course?"}]})
print(result["messages"][-1].content)
```

Compare this with the hand-written loop in our [AI agent tutorial](/blog/build-ai-agent-python): `create_agent` runs the same model → tool → model cycle for you.

## Example 2: The shape of a RAG pipeline

A minimal RAG flow in LangChain looks like this (package names vary by vector store and provider; check the integration docs):

```python
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_openai import OpenAIEmbeddings
from langchain_chroma import Chroma

docs = PyPDFLoader("syllabus.pdf").load()
chunks = RecursiveCharacterTextSplitter(chunk_size=800, chunk_overlap=100).split_documents(docs)
store = Chroma.from_documents(chunks, OpenAIEmbeddings())
retriever = store.as_retriever(search_kwargs={"k": 4})

question = "Which module covers vector databases?"
context = "\n\n".join(d.page_content for d in retriever.invoke(question))
answer = model.invoke(f"Answer using only this context:\n{context}\n\nQuestion: {question}")
print(answer.content)
```

The steps are: **load → split → embed → store → retrieve → generate**. You can also give the retriever to an agent as a tool, so the agent decides when to search.

## How a request flows through a LangChain app

1. The user asks a question.
2. The application (or agent) decides whether to retrieve documents or call tools.
3. Retrieved context and tool results are added to the messages.
4. The chat model generates a response.
5. Optional: outputs are validated, parsed into structured data and logged for tracing.

## LangChain vs LangGraph: when to use which

- Use **LangChain's `create_agent`** for standard agents: a model, some tools, and a loop.
- Drop down to **LangGraph** when you need explicit control: custom branching, multiple agents, long-running tasks that pause and resume, or approval steps at specific points.

Because `create_agent` is built on LangGraph, moving between the two is natural.

## Common beginner mistakes

- **Copying old tutorials.** LangChain changed significantly before 1.0; many older examples use deprecated patterns. Prefer the official docs.
- **Skipping evaluation.** Build a small set of test questions with expected answers and check them after each change.
- **Huge chunks or tiny chunks** in RAG. Experiment with chunk size and overlap.
- **Not reading traces.** Tracing shows exactly which documents were retrieved and which tools were called.

## Career relevance

LangChain appears frequently in requirements for Generative AI engineer and AI agent developer roles, usually alongside Python, RAG, vector databases and an LLM provider API. A portfolio project such as a document assistant built with LangChain, with an evaluation set and a short write-up, is a strong signal to recruiters. See our [AI portfolio guide](/blog/ai-portfolio-for-freshers).

## Frequently asked questions

### Is LangChain free?

The LangChain and LangGraph libraries are open source. You pay separately for the model APIs and any hosted services (vector databases, LangSmith) you choose to use.

### Do I need LangChain to build LLM apps?

No, but it speeds up common patterns and makes switching providers easier. Many developers learn the raw SDK first, then use LangChain for larger projects.

### Which language should I use: Python or JavaScript?

Python is the most common choice for AI work and has the widest set of integrations. JavaScript/TypeScript is a good choice if you are building web applications end to end.

### Is LangChain good for production?

Many teams run LangChain and LangGraph in production. The 1.0 releases focused on stability, and LangGraph adds the durability and control production workflows need.

## Conclusion

LangChain gives you standard building blocks (models, prompts, loaders, vector stores, retrievers, tools and agents) so you can build LLM applications without reinventing the plumbing. Learn the raw concepts first, then use LangChain to build faster, and move to LangGraph when your workflows need precise control.

**Learn LangChain on real projects.** TopQ Academy's [Generative AI & AI Agents course](/courses/generative-ai-agents) uses Python and LangChain to build RAG assistants and AI agents. [Get in touch](/contact) to join a batch online or in Mysuru.

### References

- [LangChain documentation](https://docs.langchain.com/)
- LangChain, [LangChain and LangGraph 1.0 announcement](https://blog.langchain.com/langchain-langgraph-1dot0) (October 2025)
