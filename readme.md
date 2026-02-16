<div align="center">

# 🧠 Scribd Insight

### The Document Intelligence Agent

An autonomous research assistant that reads, verifies, and cites complex technical documents.

*Built with Gemini 2.5, LangGraph, and Pinecone.*

![Demo Screenshot](./screenshot.png)

[How it Works](#-how-it-works) • [Tech Stack](#-tech-stack) • [Quick Start](#-quick-start) • [Enterprise Vision](#-enterprise-roadmap)

</div>

---

# 🚨 The Problem: "Hallucinations"

Traditional **RAG (Retrieval-Augmented Generation)** systems often fail when dealing with complex, technical PDFs. They retrieve the wrong text, and the LLM confidently makes up an answer.

---

# ✅ The Solution: Agentic Verification

Scribd Insight is not just a chatbot. It is a **self-correcting agent**. It doesn't blindly trust its search results — it grades them.

> "It's like having a research assistant who double-checks their work before reporting back to you."

---

# 🧩 How it Works

The system operates on a **graph-based workflow** (built with LangGraph). Instead of a straight line, the logic works in a loop:

```
Retrieve → Grade → Rewrite → Synthesize
```

## 1️⃣ The Retrieval 🔍

The agent searches Pinecone (Vector Database) for the most relevant paragraphs using semantic meaning — not just keywords.

Example:

Searching for **"tumor"** also finds:

* lesion
* malignancy
* related pathology references

---

## 2️⃣ The Grader 👩‍🏫

A specialized AI model (Gemini Flash) reads the retrieved text and asks:

> "Does this actually answer the user's question?"

* If YES → Proceed to answer
* If NO → Reject the data and trigger a rewrite

---

## 3️⃣ The Rewrite 🔄

If the search fails, the agent re-phrases the question to be more specific and tries searching again. This loop ensures high accuracy even for vague user queries.

---

## 4️⃣ The Synthesis ✍️

Finally, Gemini 2.5 Pro synthesizes the verified facts into a clean, cited answer.

---

# 🛠️ Tech Stack

| Component        | Technology                 | Description                                          |
| ---------------- | -------------------------- | ---------------------------------------------------- |
| Orchestration    | LangGraph                  | Manages the stateful retrieve → grade → rewrite loop |
| Reasoning Engine | Gemini 2.5 Pro             | High-intelligence model for final answer synthesis   |
| Routing Engine   | Gemini 2.5 Flash           | High-speed model for grading and query rewriting     |
| Vector DB        | Pinecone                   | Serverless vector storage (dimension: 3072, cosine)  |
| Ingestion        | LlamaParse                 | Advanced PDF parsing preserving layout and tables    |
| Frontend         | React + Vite + Tailwind v4 | High-performance UI                                  |

---

# ⚡ Quick Start

## 1️⃣ Clone the Repository

```bash
git clone https://github.com/your-username/scribd-insight.git
cd scribd-insight
```

---

## 2️⃣ Setup Environment

Create a `.env` file in the root directory:

```env
# AI Keys
GOOGLE_API_KEY=your_gemini_key_here
PINECONE_API_KEY=your_pinecone_key_here
PINECONE_INDEX=scribd-insight

# Configuration
PORT=3000
NODE_ENV=development
```

---

## 3️⃣ Install & Run

We run the backend and frontend simultaneously.

### Terminal 1 (Backend)

```bash
npm install
npm run dev
```

### Terminal 2 (Frontend)

```bash
cd frontend
npm install
npm run dev
```

---

# 🚀 Open in Browser

[http://localhost:5173](http://localhost:5173)

---

# 🔮 Enterprise Roadmap ("Scribd Scale")

Scaling from 1 document to 100 million requires architectural shifts. Here is the engineering vision for enterprise deployment:

## Hybrid Search

Combine Vector Search (Pinecone) with Keyword Search (Elasticsearch) to handle exact-match queries (ISBNs, Authors) efficiently.

## Cross-Encoder Reranking

Add a second-stage ranking step to improve precision for the top 10 search results.

## Cold Storage Indexing

Implement Just-in-Time embedding for rarely accessed documents to save 90% on vector storage costs.

## Async Processing

Move document ingestion to a Redis/BullMQ job queue to handle massive upload spikes.

---

# 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

<div align="center">

*Built for the Scribd Engineering Team*

</div>
