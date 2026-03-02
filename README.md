# Incident Comms AI

> Transform raw technical incident data into customer-facing status page updates — powered by GPT-4o.

**Live Demo**: [incident-comms-ai.vercel.app](https://incident-comms-ai.vercel.app)

---

## What It Does

Operations teams drown in raw signals during incidents: logs, metrics, alerts, deployment histories, Slack threads. Customers just need clear, empathetic updates. This tool bridges the gap.

**Input**: CloudWatch logs, Prometheus metrics, PagerDuty alerts, GitHub deployments, Slack threads

**Output**: Professional status page updates across 4 lifecycle stages — Investigating → Identified → Monitoring → Resolved

```
Raw Technical Signals          Customer-Facing Communication
┌──────────────────┐           ┌──────────────────────────────────┐
│ "Connection       │           │ "We are currently investigating  │
│  timeout to DB    │    AI     │  reports of slower than normal   │
│  after 30000ms,   │ ───────► │  API response times. Our team   │
│  pool 50/50"      │           │  is actively investigating."     │
└──────────────────┘           └──────────────────────────────────┘
```

---

## Architecture

```mermaid
graph TB
    subgraph Data Sources
        CW[CloudWatch Logs]
        PM[Prometheus Metrics]
        PD[PagerDuty Incident]
        GH[GitHub Deployments]
        SL[Slack Thread]
    end

    subgraph Step 1: Analysis
        AC[assembleContext.ts<br/>Merge & format all sources]
        AP[ANALYSIS_PROMPT<br/>Structured JSON schema]
        AN[Internal Analysis<br/>Timeline, root cause,<br/>impact, severity]
    end

    subgraph Step 2: Generation
        GP[SYSTEM_PROMPT<br/>Hard constraints + few-shot]
        SI[Stage Instructions<br/>Investigating / Identified /<br/>Monitoring / Resolved]
        SU[Status Update<br/>Customer-facing message +<br/>confidence scores]
    end

    subgraph Step 3: Validation
        LD[Leakage Detector<br/>Regex scan for<br/>forbidden terms]
    end

    CW & PM & PD & GH & SL --> AC
    AC --> AP --> AN
    AN --> GP
    SI --> GP
    GP --> SU --> LD

    style AN fill:#fef3c7,stroke:#d97706
    style SU fill:#d1fae5,stroke:#059669
    style LD fill:#fee2e2,stroke:#dc2626
```

### The Key Architectural Decision

**The generation step never sees raw incident data.** Step 1 produces a structured internal analysis. Step 2 receives *only* that analysis — never the raw logs, metrics, or Slack messages. This means the model physically cannot leak internal system names, engineer names, or technical details because they're not in its context window during generation.

This is enforced at the code level, not just in the prompt.

### Leakage Detection

Even with architectural isolation, a post-generation regex scanner checks the output against 40+ forbidden terms (internal hostnames, engineer names, tool names, technical jargon). If any are detected, the confidence score drops and a warning is surfaced for human review.

---

## Quick Start

```bash
git clone https://github.com/dipampaul17/abnormal-th-pm.git
cd abnormal-th-pm
npm install

# Terminal 1: API server (Vercel Functions locally)
npm run dev:api

# Terminal 2: Frontend (Vite)
npm run dev
```

Open **http://localhost:5173** and paste your OpenAI API key in the header.

---

## How It Works

### 1. Data Ingestion
Five real incident data sources are bundled and assembled into a structured context string with PT timezone conversion.

### 2. Two-Step Pipeline

| Step | Input | Output | Model |
|------|-------|--------|-------|
| **Analysis** | All raw data (logs, metrics, alerts, deploys, Slack) | Structured JSON: timeline, root cause, impact, severity | GPT-4o |
| **Generation** | Structured analysis only (no raw data) | Customer-facing status update + confidence scores | GPT-4o |

### 3. Human-in-the-Loop
- Edit any generated draft inline
- Approve/reject each lifecycle stage independently
- Regenerate individual stages
- Copy to clipboard for publishing

### 4. Confidence Scoring
The model self-assesses three dimensions:
- **Factual Accuracy** — does the update match what actually happened?
- **Tone Alignment** — professional, empathetic, customer-focused?
- **No Internal Leakage** — zero exposed internal details?

Leakage detection can independently override this score downward.

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19, TypeScript, Vite |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite` plugin) |
| AI | OpenAI GPT-4o via serverless proxy |
| API | Vercel Serverless Functions |
| Font | Inter (Google Fonts) |

**No AI frameworks.** No LangChain, no agents, no vector DB. Direct SDK calls with carefully engineered prompts.

---

## Project Structure

```
├── api/
│   └── generate.ts          # Vercel serverless → OpenAI proxy
├── src/
│   ├── components/
│   │   ├── Layout.tsx        # Shell: nav bar, API key input, footer
│   │   ├── IncidentHeader.tsx# Severity, metadata, "Generate All"
│   │   ├── TimelineViz.tsx   # Dynamic timeline from PD + GitHub data
│   │   ├── LifecycleNav.tsx  # 4-stage tab navigation
│   │   ├── DraftPanel.tsx    # Editable draft + approve/copy/regen
│   │   ├── ReasoningPanel.tsx# AI reasoning + internal analysis viewer
│   │   ├── ConfidenceBar.tsx # 3 progress bars (accuracy/tone/leakage)
│   │   ├── RawDataDrawer.tsx # Collapsible raw data inspector
│   │   └── LoadingState.tsx  # Skeleton + spinner states
│   ├── data/                 # 4 JSON files + Slack thread
│   ├── hooks/
│   │   └── useGenerate.ts    # State management + generation orchestration
│   ├── lib/
│   │   ├── assembleContext.ts# Merges all data sources into prompt string
│   │   ├── generateComms.ts  # 2-step pipeline + leakage detection
│   │   ├── incidentMeta.ts   # Parses PD/GitHub for timeline + metadata
│   │   └── prompts.ts        # System prompt, analysis prompt, stage instructions
│   ├── types.ts              # All TypeScript interfaces
│   ├── App.tsx               # Main layout composition
│   └── main.tsx              # Entry point
├── .env.example
└── package.json
```

---

## Deploy

```bash
npm i -g vercel
vercel --prod
vercel env add OPENAI_API_KEY
```

Or connect the GitHub repo to Vercel for automatic deployments.
