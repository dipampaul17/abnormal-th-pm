# Incident Comms AI

Transform raw technical incident data into polished, customer-facing status page updates.

**[Live Demo](https://incident-comms-ai.vercel.app)** — paste your OpenAI API key to try it.

---

## The Problem

During an incident, your engineers are deep in CloudWatch logs, Prometheus dashboards, PagerDuty alerts, Slack threads, and deployment histories. Meanwhile, customers are refreshing your status page wondering what's going on.

Translating internal chaos into calm, professional, *leak-free* customer updates is surprisingly hard. One stray mention of "connection pool exhaustion" or "rds-prod-main" erodes trust instantly.

**This tool does that translation automatically** — across all four lifecycle stages of an incident.

## How to Use It

1. **Enter your OpenAI API key** in the top-right corner
2. **Click "Generate All Updates"** — the tool creates drafts for Investigating → Identified → Monitoring → Resolved
3. **Review each draft** — click the text to edit inline, tweak wording as needed
4. **Check confidence scores** — the model self-assesses factual accuracy, tone, and internal leakage
5. **Approve and copy** — one click to mark as approved, another to copy to your clipboard

The tab auto-advances as each stage generates, so you can watch the drafts appear in real time.

---

## Architecture

The key insight: **the generation step never sees raw incident data.**

```mermaid
flowchart LR
    subgraph sources [" "]
        direction TB
        CW[CloudWatch Logs]
        PM[Prometheus Metrics]
        PD[PagerDuty Alert]
        GH[GitHub Deploys]
        SL[Slack Thread]
    end

    subgraph step1 ["Step 1 · Analysis"]
        AN["Structured JSON\ntimeline, root cause,\nimpact, severity"]
    end

    subgraph step2 ["Step 2 · Generation"]
        SU["Customer-facing\nstatus update"]
    end

    subgraph step3 ["Step 3 · Validation"]
        LD["Leakage scan\n40+ forbidden terms"]
    end

    sources --> step1 --> step2 --> step3

    style step1 fill:#fef3c7,stroke:#d97706,color:#92400e
    style step2 fill:#d1fae5,stroke:#059669,color:#065f46
    style step3 fill:#fee2e2,stroke:#dc2626,color:#991b1b
```

**Step 1** ingests all five raw data sources and produces a structured internal analysis (timeline, root cause, customer impact, severity, resolution). This happens once and is cached.

**Step 2** receives *only* the structured analysis — never the raw logs, metrics, or Slack messages. The model physically cannot leak internal details because they aren't in its context window. Stage-specific instructions guide the tone and content for each lifecycle phase.

**Step 3** is a post-generation regex scanner that checks the output against 40+ forbidden terms (internal hostnames, engineer names, tool names, technical jargon). If anything slips through, the confidence score drops and a warning is surfaced for human review.

This is enforced at the code level, not just in the prompt.

---

## What's Inside

### Prompt Engineering

- **Hard constraints** with explicit NEVER/ALWAYS rules for internal leakage prevention
- **Bad-vs-good examples** showing exactly what leakage looks like and how to fix it
- **4 few-shot examples** — one per lifecycle stage, modeled after real Abnormal status page updates
- **Structured JSON output schema** for both the analysis and generation steps
- **Self-assessment** — the model scores its own confidence on three dimensions

### Frontend

- Clean enterprise aesthetic — white cards on gray, emerald accents, Inter font
- **Dynamic timeline** parsed from actual PagerDuty and GitHub deployment data
- **Incident metadata** extracted from PagerDuty JSON, not hardcoded
- **Inline editing** with click-to-edit and "Click to edit" hover hint
- **Approve workflow** with visual state (emerald ring, header badge, undo)
- **Progress bar** during generation showing step count (1 of 4, 2 of 4...)
- **Internal analysis viewer** — collapsible panel showing the Step 1 output for transparency
- **Token usage and cost tracking** in the footer
- **Raw data inspector** — all 5 source files viewable in collapsible sections
- Full keyboard navigation with focus-visible rings

### API

- Vercel serverless function proxying to OpenAI GPT-4o
- API key passed via `x-api-key` header (reviewer can use their own key)
- `temperature: 0.3` for consistency, `max_tokens: 2048`
- CORS headers for local development

---

## Quick Start

```bash
git clone https://github.com/dipampaul17/abnormal-th-pm.git
cd abnormal-th-pm
npm install

# Terminal 1 — API server
npm run dev:api

# Terminal 2 — Frontend
npm run dev
```

Open **http://localhost:5173** and enter your OpenAI API key in the header bar.

---

## Tech Stack

| | |
|---|---|
| **Frontend** | React 19 · TypeScript · Vite |
| **Styling** | Tailwind CSS v4 (`@tailwindcss/vite`) |
| **AI** | OpenAI GPT-4o |
| **API** | Vercel Serverless Functions |
| **Font** | Inter via Google Fonts |

No LangChain. No agents framework. No vector DB. Direct SDK calls with carefully engineered prompts.

---

## Project Structure

```
├── api/
│   └── generate.ts            Vercel serverless → OpenAI proxy
├── src/
│   ├── components/
│   │   ├── Layout.tsx          Shell, nav bar, API key input, footer
│   │   ├── IncidentHeader.tsx  Severity badge, metadata, Generate All CTA
│   │   ├── TimelineViz.tsx     Dynamic timeline from PD + GitHub data
│   │   ├── LifecycleNav.tsx    Four-stage tab navigation
│   │   ├── DraftPanel.tsx      Editable draft with approve/copy/regen
│   │   ├── ReasoningPanel.tsx  AI reasoning + internal analysis viewer
│   │   ├── ConfidenceBar.tsx   Three confidence progress bars
│   │   ├── RawDataDrawer.tsx   Collapsible raw data inspector
│   │   └── LoadingState.tsx    Progress bar with step counter
│   ├── data/                   4 JSON files + Slack thread
│   ├── hooks/
│   │   └── useGenerate.ts      State management + generation orchestration
│   ├── lib/
│   │   ├── assembleContext.ts  Merges all data sources with TZ conversion
│   │   ├── generateComms.ts   Two-step pipeline + leakage detection
│   │   ├── incidentMeta.ts    Parses PD/GitHub for timeline + metadata
│   │   └── prompts.ts         System prompt, analysis prompt, stage instructions
│   ├── types.ts               TypeScript interfaces
│   ├── App.tsx                 Main composition
│   └── main.tsx               Entry point
├── .env.example
└── package.json
```

---

## Deploy

```bash
vercel --prod
vercel env add OPENAI_API_KEY
```

Or connect the GitHub repo to Vercel for automatic deploys on push.
