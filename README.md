# Trinethra — Supervisor Feedback Analyzer
### DeepThought Software Developer Internship Assignment

---

## What This Is

A web application that takes a supervisor transcript as input, runs it through a local LLM (Ollama), and produces a structured assessment draft for a psychology intern to review, edit, and finalize.

The tool does NOT replace the intern's judgment. It produces a draft. The AI suggests; the human decides.

---

## Setup Instructions

### Prerequisites
- Node.js installed
- Ollama installed from [ollama.com](https://ollama.com)

### Step 1: Pull the model
```bash
ollama pull llama3.2
```

### Step 2: Start Ollama
Ollama runs as a background service after install. Verify it's running:
```bash
curl http://localhost:11434
```

### Step 3: Install and start the backend
```bash
cd backend
npm install
node server.js
```
Backend runs on http://localhost:5000

### Step 4: Install and start the frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on http://localhost:5173

### Step 5: Use the app
- Open http://localhost:5173
- Paste a supervisor transcript
- Click "Run Analysis"
- Wait 30-60 seconds for the LLM to respond

---

## Model Choice

**Model used: llama3.2 (3B)**

Chosen because:
- Small enough to run on most laptops (2GB, requires 8GB RAM)
- Fast enough for a 10-minute workflow
- Sufficient for structured JSON output with detailed prompting

Tradeoff: Smaller models are less reliable at following complex instructions. A larger model (mistral 7B, llama3:70b) would produce more consistent results, especially on the 6 vs 7 scoring boundary.

---

## Architecture

```
React Frontend (port 5173)
        ↓ POST /analyze { transcript }
Express Backend (port 5000)
        ↓ POST /api/generate { prompt + transcript }
Ollama (port 11434)
        ↓ structured JSON response
Express Backend (validates + parses JSON)
        ↓ { data, complete }
React Frontend (displays structured analysis)
```

The frontend sends the raw transcript to the backend. The backend builds a detailed prompt using the DT rubric, KPI definitions, assessment dimensions, and bias warnings, then sends it to Ollama. The response is parsed, validated, and returned to the frontend.

---

## Design Challenges Tackled

### Challenge 1: Structured Output Reliability
LLMs don't always return clean JSON. My approach:
- Explicit negative prompting: "Return ONLY valid JSON. No explanation outside JSON. No markdown. No backticks."
- Backend strips markdown backticks before parsing (`response.replace(/```json/g, "")`)
- Try/catch around JSON.parse with raw response logged on failure
- `complete` flag returned alongside data so frontend can warn user if fields are missing

### Challenge 2: Showing Uncertainty
The tool is designed so the intern treats output as a draft, not a verdict:
- "AI-generated draft. Human review required" warning at the top of the UI
- Confidence field (low/medium/high) displayed 
- Complete/Partial status shown at the bottom
- Evidence cards show interpretation alongside quotes so intern can evaluate AI reasoning

### Challenge 3: Gap Detection
The prompt explicitly instructs the model to check all 4 assessment dimensions (execution, systems_building, kpi_impact, change_management) and flag which ones the transcript did NOT cover. Each gap includes a detail explaining why it matters for the assessment.

### Challenge 4: Supervisor Bias Detection
The prompt includes explicit bias warnings (helpfulness bias, presence bias, halo effect, recency bias) and a few-shot example of the helpfulness bias trap — the Anil pattern where glowing supervisor language masks task absorption rather than systems building.

---
## Human-in-the-Loop Design

The tool is intentionally designed as an assistive system rather than an autonomous evaluator.

The psychology intern remains responsible for:
- validating evidence quality,
- reviewing score justification,
- identifying hallucinated conclusions,
- and making the final assessment decision.

The AI generates a structured draft to reduce analysis time, not replace human judgment.


## Known Limitations

### 1. Anil Scoring Problem (Helpfulness Bias)
Transcript 3 (Anil at Prabhat Foods) consistently scores 8-9 despite expected range of 5-6. The model responds to positive supervisor language ("my right hand") and ignores the task absorption signals even with explicit bias instructions.

Root cause: llama3.2 (3B) is too small to reliably override strong sentiment with reasoning instructions. A larger model would handle this better.

Fix with more time: Add few-shot examples directly showing the Anil pattern with correct score, not just a written instruction about it.

### 2. KPI Field Inconsistency
The model occasionally returns full KPI descriptions instead of IDs (e.g., "pat: profitability, cost reduction" instead of just "pat"). The frontend handles this gracefully by displaying whatever the model returns.

### 3. Score-Label Mismatch
Occasionally the model assigns a score of 8 but uses the label for score 6. This is a known llama3.2 consistency issue with structured output.

---

## What I'd Improve With More Time

1. **Few-shot examples in prompt** — Add 2-3 complete transcript→score examples directly in the prompt. This is the most effective way to fix the Anil scoring problem and improve overall consistency.

2. **Side-by-side layout** — Transcript on the left, analysis on the right. More usable for interns working through multiple transcripts.

3. **Editable output** — Let the intern edit the AI-suggested score and justification before finalizing. The tool is meant to be a draft, so editable fields make that explicit.

4. **Retry logic** — If JSON parsing fails, automatically retry the Ollama call once before returning an error.

5. **Larger model support** — Make the model configurable via environment variable so the same app can use mistral or llama3:70b for better accuracy on complex transcripts.

---

## Prompt Engineering Approach

The prompt is structured in 6 sections:
1. Role definition — who the AI is and what it's producing
2. Full rubric with band descriptions and the critical 6 vs 7 boundary
3. Layer 1 vs Layer 2 distinction with the survivability test
4. 8 KPI definitions with plain-language supervisor signals
5. 4 assessment dimensions for gap detection
6. Supervisor bias patterns with explicit examples

Negative prompting used:
- "Return ONLY valid JSON"
- "Do NOT invent facts not present in transcript"
- "High supervisor praise does NOT mean high score"
- "If Fellow left tomorrow and everything stops → score is 5-6 maximum"

---

## Commit History

Commits show incremental development:
1. Initial Express server setup
2. Basic Ollama connection test
3. Dynamic transcript input + basic prompt
4. Guardrails — input validation + JSON parsing
5. Full rubric + KPI prompt rewrite
6. Bias detection + helpfulness bias trap
7. Frontend — basic display
8. Frontend — rich output with evidence cards, KPI mapping, gaps
9. README