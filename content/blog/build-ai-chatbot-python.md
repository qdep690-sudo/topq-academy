---
title: How to Build an AI Chatbot Using Python
short_title: Build an AI Chatbot in Python
seo_title: How to Build an AI Chatbot Using Python (Step-by-Step Guide)
seo_description: "Build an AI chatbot in Python step by step: a terminal bot with memory, a Streamlit web app, document grounding with RAG, and production safety tips."
excerpt: This hands-on guide builds an AI chatbot in Python in three stages, a terminal bot, a web app and a document-grounded assistant, explaining each design decision along the way.
category: agentic-ai
tags: [chatbot, python, llm api, streamlit, tutorial]
primary_keyword: build AI chatbot python
secondary_keywords: [python chatbot tutorial, ai chatbot with python, streamlit chatbot, llm chatbot]
related_course: generative-ai-agents
image_alt: "TopQ Academy cover titled ‘How to Build an AI Chatbot Using Python’, with an orange agent hub linked to surrounding tool nodes"
publish_order: 12
published_at: 2026-12-04
---

A chatbot is the most common first project in Generative AI, and for good reason: it teaches you how language model APIs work, how conversation memory is handled, how to design prompts and how to put an AI feature in front of users.

In this tutorial you will build a chatbot in Python in three stages:

1. A **terminal chatbot** with conversation memory.
2. A **web chatbot** with a chat interface using Streamlit.
3. A **document-grounded assistant** that answers from your own content.

We use the OpenAI API in the examples; the same ideas apply to Gemini, Claude, Amazon Bedrock and open-source models (see [ChatGPT vs Gemini vs Claude](/blog/chatgpt-vs-gemini-vs-claude) for how the major assistants compare).

## Prerequisites

- Python 3.10 or newer and basic Python knowledge.
- An API key from your model provider, stored in an environment variable, never in your code.

```bash
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install openai streamlit
export OPENAI_API_KEY="your-key"  # Windows PowerShell: $env:OPENAI_API_KEY="your-key"
```

## How an LLM chatbot actually works

Language model APIs are **stateless**: the model does not remember your previous message. A chatbot creates the feeling of memory by **sending the conversation history with every request**.

Each turn:

1. Append the user's message to a list of messages.
2. Send the instructions plus the whole list to the model.
3. Show the model's reply and append it to the list.

That list is the chatbot's memory. Everything else is user interface and safety.

## Stage 1: A terminal chatbot with memory

```python
import os
from openai import OpenAI

client = OpenAI()  # reads OPENAI_API_KEY
MODEL = os.getenv("OPENAI_MODEL", "gpt-5-mini")  # pick a current model from the provider's docs
INSTRUCTIONS = (
    "You are StudyBuddy, a friendly tutor for engineering students. "
    "Explain concepts simply, with a short example. If you are not sure, say so."
)
MAX_TURNS = 20  # keep the last 20 messages to control cost and context size

history = []

print("StudyBuddy ready. Type 'quit' to exit.")
while True:
    user = input("You: ").strip()
    if user.lower() in {"quit", "exit"}:
        break
    if not user:
        continue

    history.append({"role": "user", "content": user})
    response = client.responses.create(
        model=MODEL,
        instructions=INSTRUCTIONS,
        input=history[-MAX_TURNS:],
    )
    reply = response.output_text
    history.append({"role": "assistant", "content": reply})
    print(f"StudyBuddy: {reply}\n")
```

Try asking "What is recursion?" followed by "Can you give a Python example of that?" The second question works because "that" is understood from the history.

### Design decisions explained

- **Instructions** (the system prompt) define the bot's role, tone and limits. They are the most important part of a chatbot. See [prompt engineering](/blog/what-is-prompt-engineering).
- **Trimming history** with `MAX_TURNS` prevents the context from growing forever. Longer-lived bots summarise older turns instead of dropping them.
- **Model as configuration:** reading the model name from an environment variable lets you switch models without code changes.

## Stage 2: A web chatbot with Streamlit

Streamlit turns a Python script into a web app. Its chat elements make a ChatGPT-style interface very short to write. Save this as `app.py`:

```python
import os
import streamlit as st
from openai import OpenAI

client = OpenAI()
MODEL = os.getenv("OPENAI_MODEL", "gpt-5-mini")
INSTRUCTIONS = (
    "You are StudyBuddy, a friendly tutor for engineering students. "
    "Explain concepts simply, with a short example. If you are not sure, say so."
)

st.title("StudyBuddy")

if "messages" not in st.session_state:
    st.session_state.messages = []

for msg in st.session_state.messages:
    with st.chat_message(msg["role"]):
        st.markdown(msg["content"])

if prompt := st.chat_input("Ask a question about your subjects"):
    st.session_state.messages.append({"role": "user", "content": prompt})
    with st.chat_message("user"):
        st.markdown(prompt)

    with st.chat_message("assistant"):
        with st.spinner("Thinking..."):
            response = client.responses.create(
                model=MODEL,
                instructions=INSTRUCTIONS,
                input=st.session_state.messages[-20:],
            )
        reply = response.output_text
        st.markdown(reply)
    st.session_state.messages.append({"role": "assistant", "content": reply})
```

Run it with `streamlit run app.py` and open the local address it prints.

**What is new here:**

- `st.session_state` stores the conversation for each browser session, replacing our `history` list.
- `st.chat_message` and `st.chat_input` render the chat bubbles and input box.
- Streamlit reruns the script on every interaction, so we redraw past messages at the top.

### Optional: streaming responses

Users prefer seeing text appear as it is generated. Most provider SDKs support streaming, where you receive the reply in small pieces and display them as they arrive. Check your provider's streaming documentation; Streamlit's `st.write_stream` can display a stream of text chunks.

## Stage 3: Answering from your own documents

A general chatbot only knows its training data. To answer questions about your syllabus, company policies or product manuals, add **retrieval-augmented generation (RAG)**:

1. Split your documents into chunks.
2. Create embeddings and store them in a vector database.
3. For each question, retrieve the most relevant chunks.
4. Add them to the prompt with an instruction to answer only from that context.

The simplest change to our chatbot is to build the instructions per question:

```python
def grounded_instructions(context: str) -> str:
    return (
        INSTRUCTIONS
        + "\n\nAnswer using ONLY the context below. If the answer is not in the context, "
        "say you don't know and suggest who to ask.\n\nContext:\n" + context
    )
```

Here `context` is the text of the retrieved chunks. Our [RAG guide](/blog/what-is-rag) explains retrieval in depth, and [What is LangChain?](/blog/what-is-langchain) shows a compact loader → splitter → vector store pipeline you can plug in.

## Stage 4 (optional): Give the chatbot tools

When the chatbot needs live information (today's timetable, an order status, a calculation), let the model call functions. That turns your chatbot into an **agent**. Our [AI agent tutorial](/blog/build-ai-agent-python) shows the full tool-calling loop.

## Making your chatbot production-ready

A demo becomes a real product when you handle these concerns:

- **API key security:** keep keys on the server. Never put them in browser code or a public repository.
- **Cost control:** limit history length, set maximum output length, and set spending limits on your provider account.
- **Rate limits and errors:** catch API errors and show a friendly message; retry with back-off for temporary failures.
- **Safety:** use clear instructions on what the bot should not do, consider your provider's moderation tools, and treat user input as untrusted (prompt injection is a real risk).
- **Privacy:** tell users what is stored, avoid logging sensitive personal data, and follow applicable data-protection law.
- **Evaluation:** keep a list of test questions with expected answers and check them after each change to the prompt or model.
- **Deployment:** Streamlit apps can be deployed to Streamlit Community Cloud or any cloud platform; for larger products, build an API backend (for example, with FastAPI) and a separate web front end.

## Chatbot project ideas for your portfolio

1. **Syllabus assistant:** answers questions from your university's course documents, with citations.
2. **Interview practice bot:** asks technical questions for a chosen role and gives feedback. Pair it with our [AI interview questions](/blog/ai-interview-questions-for-freshers) list.
3. **Local business helpdesk:** answers questions about a shop's products and hours, and collects enquiries.
4. **Multilingual helper:** explains concepts in English and Kannada or Hindi.
5. **SQL helper:** turns plain-English questions into SQL for a sample database and explains the query.

For each project, include a README with the problem, architecture, screenshots and an honest note on limitations. See [how to build an AI portfolio](/blog/ai-portfolio-for-freshers).

## Frequently asked questions

### Can I build a chatbot without paying for an API?

You can run open-source models locally with tools such as Ollama, or use free tiers where providers offer them. Local models need a reasonably powerful computer and are generally less capable than the largest hosted models.

### Which is better for a chatbot UI: Streamlit, Gradio or a web framework?

Streamlit and Gradio are fastest for prototypes and demos. For a production product with custom design and many users, a web framework front end with an API backend gives more control.

### How do I stop my chatbot from making things up?

Ground it in your own documents with RAG, instruct it to say when it does not know, show sources, and test it with questions it should refuse or not know.

### Is building a chatbot enough to get a Generative AI job?

A basic chatbot is a good first step, but recruiters value projects that go further: RAG with evaluation, tool use, deployment and clear documentation.

## Conclusion

Building a chatbot in Python teaches the foundations of Generative AI development: stateless APIs, conversation memory, prompt design, user interfaces, grounding and safety. Start with the terminal version, move to a web app, then ground it in real documents. Each stage is a step towards the RAG systems and agents that companies build.

**Go from chatbot to production AI applications.** TopQ Academy's [Generative AI & AI Agents course](/courses/generative-ai-agents) covers LLM APIs, prompt engineering, RAG, vector databases, agents and deployment through hands-on projects. [Contact us](/contact) to join online or at our Mysuru campus.

### References

- OpenAI, [Text generation and conversation state](https://platform.openai.com/docs/guides/conversation-state)
- Streamlit, [Build a basic LLM chat app](https://docs.streamlit.io/develop/tutorials/chat-and-llm-apps/build-conversational-apps)
