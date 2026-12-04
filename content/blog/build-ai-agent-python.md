---
title: How to Build Your First AI Agent Using Python
short_title: Build an AI Agent in Python
seo_title: How to Build Your First AI Agent in Python (Step by Step)
seo_description: Build your first AI agent in Python step by step: define tools, run the tool-calling loop with an LLM API, add memory and limits, then move to LangChain.
excerpt: The best way to understand AI agents is to build one without a framework first. This step-by-step tutorial builds a working tool-using agent in about 80 lines of Python.
category: agentic-ai
tags: [ai agents, python, tool calling, openai api, tutorial]
primary_keyword: build AI agent python
secondary_keywords: [ai agent tutorial, python ai agent, function calling python, agentic ai tutorial]
related_course: generative-ai-agents
image_alt: "TopQ Academy cover titled ‘How to Build Your First AI Agent Using Python’, with an orange agent hub linked to surrounding tool nodes"
trending: true
publish_order: 37
published_at: 2026-12-04
---

Frameworks make AI agents easy to assemble, but they also hide what is happening. If you build your first agent with plain Python, you will understand every framework you meet afterwards, because they all run the same loop underneath.

In this tutorial you will build a small **study-helper agent** that can look up notes, do calculations and check today's date, deciding for itself which tool to use. It runs on the OpenAI API (the same ideas work with Gemini, Claude and other providers), and the whole thing is about 80 lines.

If agents are new to you, read [What is agentic AI?](/blog/what-is-agentic-ai) first for the concepts.

## What you will build

You ask: *"I have 3 assignments worth 15 marks each and a test worth 40. What's the total, and what do my notes say about overfitting?"*

The agent will:

1. Decide it needs the **calculator** tool for the marks.
2. Decide it needs the **notes search** tool for overfitting.
3. Run both, read the results and write one combined answer.

You never tell it which tools to use. That decision is what makes it an agent.

## Prerequisites

- Python 3.10 or newer.
- Basic Python: functions, dictionaries, JSON.
- An API key from your model provider. Never hard-code keys in your code or commit them to GitHub; use environment variables.

```bash
python -m venv .venv
source .venv/bin/activate        # on Windows: .venv\Scripts\activate
pip install openai
export OPENAI_API_KEY="your-key"  # on Windows PowerShell: $env:OPENAI_API_KEY="your-key"
```

## How tool calling works

Before the code, the key idea. **The model never runs your tools itself.** Instead:

1. You describe your tools to the model: name, purpose and parameters (as a JSON schema).
2. You send the user's question plus those descriptions.
3. If the model decides a tool would help, it replies with a **function call**: the tool name and arguments, instead of a final answer.
4. *Your code* runs the function and sends the result back.
5. The model uses the result to continue: either calling another tool or giving the final answer.

That cycle (model decides, code acts, model observes) is the **agent loop**.

## Step 1: Write the tools

Tools are ordinary Python functions. Keep them small and predictable.

```python
import ast
import json
import operator
from datetime import date

NOTES = {
    "overfitting": "Overfitting is when a model learns noise in the training data and performs "
                   "poorly on new data. Fixes: more data, simpler models, regularisation, cross-validation.",
    "gradient descent": "Gradient descent updates parameters in the direction that reduces the loss, "
                        "using a learning rate to control the step size.",
    "rag": "Retrieval-augmented generation retrieves relevant documents and gives them to the LLM "
           "so answers are grounded in your data.",
}

def search_notes(topic: str) -> str:
    """Return the note whose title appears in the topic, if any."""
    topic = topic.lower()
    for title, text in NOTES.items():
        if title in topic or topic in title:
            return text
    return f"No notes found for '{topic}'. Available topics: {', '.join(NOTES)}"

# A safe calculator: evaluates + - * / and brackets only (never use eval on model output).
OPS = {ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul, ast.Div: operator.truediv}

def _eval(node):
    if isinstance(node, ast.Constant) and isinstance(node.value, (int, float)):
        return node.value
    if isinstance(node, ast.BinOp) and type(node.op) in OPS:
        return OPS[type(node.op)](_eval(node.left), _eval(node.right))
    raise ValueError("Only numbers and + - * / are allowed")

def calculate(expression: str) -> str:
    try:
        return str(_eval(ast.parse(expression, mode="eval").body))
    except Exception as exc:
        return f"Error: {exc}"

def get_today() -> str:
    return date.today().isoformat()

TOOL_FUNCTIONS = {"search_notes": search_notes, "calculate": calculate, "get_today": get_today}
```

Notice the calculator. It would be tempting to use Python's `eval`, but **never execute model-generated text directly**: it could contain anything. Validating tool inputs is part of building agents safely.

## Step 2: Describe the tools to the model

The model only knows what you tell it. Clear descriptions are what make it choose the right tool.

```python
TOOLS = [
    {
        "type": "function",
        "name": "search_notes",
        "description": "Look up the student's study notes on a machine learning topic.",
        "parameters": {
            "type": "object",
            "properties": {"topic": {"type": "string", "description": "Topic to search, e.g. 'overfitting'"}},
            "required": ["topic"],
        },
    },
    {
        "type": "function",
        "name": "calculate",
        "description": "Evaluate an arithmetic expression with + - * / and brackets.",
        "parameters": {
            "type": "object",
            "properties": {"expression": {"type": "string", "description": "e.g. '3*15 + 40'"}},
            "required": ["expression"],
        },
    },
    {
        "type": "function",
        "name": "get_today",
        "description": "Get today's date in YYYY-MM-DD format.",
        "parameters": {"type": "object", "properties": {}},
    },
]
```

## Step 3: Write the agent loop

This is the heart of the agent. It keeps calling the model until the model stops asking for tools, with a hard limit on steps so it can never loop forever.

```python
import os
from openai import OpenAI

client = OpenAI()  # reads OPENAI_API_KEY from the environment
MODEL = os.getenv("OPENAI_MODEL", "gpt-5-mini")  # use any current model from OpenAI's models page
INSTRUCTIONS = (
    "You are a helpful study assistant for engineering students. "
    "Use the tools when they help; never guess numbers you can calculate. "
    "If the notes don't cover something, say so."
)
MAX_STEPS = 6

def run_agent(question: str, history: list | None = None) -> str:
    messages = (history or []) + [{"role": "user", "content": question}]

    for step in range(MAX_STEPS):
        response = client.responses.create(
            model=MODEL, instructions=INSTRUCTIONS, tools=TOOLS, input=messages
        )
        messages += response.output  # keep the model's turn (including any tool calls)

        calls = [item for item in response.output if item.type == "function_call"]
        if not calls:
            return response.output_text  # no tool needed: this is the final answer

        for call in calls:
            func = TOOL_FUNCTIONS.get(call.name)
            args = json.loads(call.arguments or "{}")
            result = func(**args) if func else f"Unknown tool {call.name}"
            print(f"  [step {step + 1}] {call.name}({args}) -> {result[:60]}")
            messages.append({"type": "function_call_output", "call_id": call.call_id, "output": result})

    return "I couldn't finish within the step limit. Please try a simpler question."

if __name__ == "__main__":
    print(run_agent(
        "I have 3 assignments worth 15 marks each and a test worth 40. "
        "What's the total, and what do my notes say about overfitting?"
    ))
```

Run it with `python agent.py`. You should see the agent call `calculate` with something like `3*15 + 40`, call `search_notes` with `overfitting`, and then produce one answer combining both. The exact wording varies between runs: that is normal for language models.

### What just happened?

- **Turn 1:** the model returned two function calls instead of text.
- **Your code** ran both functions and appended their outputs, each matched to its call by `call_id`.
- **Turn 2:** the model saw the results and wrote the final answer.

That is the full agent pattern. Everything else (frameworks, multi-agent systems, MCP servers) builds on this loop.

## Step 4: Add conversation memory

To let the agent remember earlier turns, keep the `messages` list between questions. A simple approach is to return it from `run_agent` and pass it back in. For long conversations, summarise or trim older turns so you stay within the context window and keep costs down.

## Step 5: Make it safer and more reliable

Before an agent touches anything real, add these habits:

- **Least privilege:** only expose tools the agent truly needs. A read-only database tool is far safer than one that can delete.
- **Validate arguments** in every tool, as the calculator does.
- **Require confirmation** for irreversible actions such as sending emails or making payments.
- **Log every step**: tool, arguments and result, so you can debug and audit.
- **Limit steps and cost** with a maximum loop count and token budget.
- **Test with many questions**, including tricky and adversarial ones, and record how often the agent succeeds.

## Step 6: Where to go next

1. **Add real tools:** a weather API, a SQL database of your college timetable, or web search.
2. **Add knowledge with RAG:** let the agent search a vector database of your notes. See [What is RAG?](/blog/what-is-rag)
3. **Use a framework:** rebuild this agent with LangChain's `create_agent` and compare. Read [What is LangChain?](/blog/what-is-langchain)
4. **Build structured workflows** with [LangGraph](/blog/langgraph-explained) when you need branching, retries or human approval.
5. **Try multiple agents:** a researcher and a writer working together. See [Multi-agent AI systems](/blog/multi-agent-ai-systems).

## Common mistakes beginners make

- **Vague tool descriptions,** so the model picks the wrong tool or none.
- **No step limit,** so a confused agent loops and burns tokens.
- **Trusting tool arguments blindly**, which is a security risk.
- **Too many tools at once.** Start with two or three; add more as needed.
- **Not reading the intermediate steps.** The logs are where you learn.

## Frequently asked questions

### Can I build this with Gemini or Claude instead of OpenAI?

Yes. Both offer tool (function) calling with the same idea: describe tools, receive a tool request, run it, send the result back. The request format differs slightly, so check each provider's documentation. Frameworks like LangChain hide those differences.

### Is this a "real" AI agent?

Yes. It perceives a goal, chooses actions, uses tools and adapts based on results. Production agents add more tools, memory, guardrails and evaluation, but the loop is the same.

### How much does running this cost?

Each loop iteration is an API call billed by tokens. A small agent like this, used for practice, costs very little; check your provider's pricing page and set a spending limit on your account.

### Do I need a GPU?

No. The model runs on the provider's servers. Your code only sends requests and runs small Python functions.

## Conclusion

An AI agent is a loop: the model decides, your code acts, the model observes, and so on until the job is done. Building one by hand, with safe tools and clear limits, teaches you more about agentic AI than any framework demo, and gives you a strong, explainable project for your portfolio.

**Want guided practice building agents for real workflows?** TopQ Academy's [Generative AI & AI Agents course](/courses/generative-ai-agents) covers tool calling, memory, multi-agent systems and deployment, including an AI agent workflow project. [Contact us](/contact) to join online or at our Mysuru campus.

### References

- OpenAI, [Function calling guide](https://platform.openai.com/docs/guides/function-calling)
- Yao et al., [ReAct: Synergizing Reasoning and Acting in Language Models](https://arxiv.org/abs/2210.03629) (2022)
