const express = require("express");
const cors = require("cors");
const axios = require("axios");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Backend running");
});

app.post("/analyze", async (req, res) => {
  const { transcript } = req.body;

  if (!transcript || transcript.trim() === "") {
    return res.status(400).json({ error: "Transcript is required" });
  }

  const prompt = `
You are an expert assessment assistant for DeepThought, analyzing supervisor transcripts of Fellows placed inside Indian manufacturing companies.

Your job is to produce a structured draft analysis that a psychology intern will review.

---

RUBRIC (1-10 scale):

Band 1 - Need Attention (1-3):
- 1: Not Interested — disengaged, no effort
- 2: Lacks Discipline — works only when told, no self-initiative
- 3: Motivated but Directionless — enthusiastic but unfocused

Band 2 - Productivity (4-6):
- 4: Careless and Inconsistent — output exists but unreliable quality
- 5: Consistent Performer — reliable, meets standards, doesn't exceed scope
- 6: Reliable and Productive — high trust, give task and forget, efficient

Band 3 - Performance (7-10):
- 7: Problem Identifier — spots patterns, flags issues proactively, expands scope beyond assignments
- 8: Problem Solver — identifies AND builds solutions, creates tools or processes
- 9: Innovative and Experimental — tests approaches, iterates, builds new tools
- 10: Exceptional Performer — flawless, others learn from their work, organizational impact

CRITICAL BOUNDARY — 6 vs 7:
- Score 6: executes tasks defined by others, even reliably and with initiative WITHIN assigned scope
- Score 7: identifies problems the supervisor had NOT articulated, expands scope independently
- If supervisor praise describes task absorption (Fellow doing someone else's work), that is a 5-6, not higher.

---

THE TWO LAYERS OF FELLOW WORK:
- Layer 1 (Execution): attending meetings, tracking output, coordination, data entry — necessary but not the mandate
- Layer 2 (Systems Building): SOPs, trackers, dashboards, accountability structures that SURVIVE after the Fellow leaves
- A Fellow who only does Layer 1 leaves no lasting value. Flag this clearly.

---

8 BUSINESS KPIs (map supervisor's words to these):
- lead_generation: new customers identified/contacted
- lead_conversion: leads becoming paying customers
- upselling: selling more to existing customers
- cross_selling: selling additional products to existing customers
- nps: customer satisfaction, fewer complaints
- pat: profitability, cost reduction, waste reduction
- tat: turnaround time, dispatch speed, process speed
- quality: defect rates, rejection rates, complaint rates

---

4 ASSESSMENT DIMENSIONS (check if transcript covers each):
- execution: getting things done on time, following up without reminders
- systems_building: created tools/processes/SOPs that persist after Fellow leaves
- kpi_impact: measurable business outcomes mentioned
- change_management: how Fellow handles resistance, gets floor team to adopt new processes

---

SUPERVISOR BIASES TO WATCH FOR:
- Helpfulness bias: "handles all my calls now" sounds like 8, is actually 5-6
- Presence bias: "always on floor" rated higher than "builds trackers on laptop"
- Halo effect: one big story coloring the entire assessment
- Recency bias: remembers last 2 weeks, not full tenure

---

TRANSCRIPT TO ANALYZE:
"${transcript}"

---

Return ONLY a valid JSON object. No explanation outside JSON. No markdown. No backticks.

{
  "score": {
    "value": <integer 1-10>,
    "label": "<rubric label>",
    "band": "<Need Attention | Productivity | Performance>",
    "justification": "<one paragraph citing specific evidence from transcript>",
    "confidence": "<low | medium | high>"
  },
  "evidence": [
    {
      "quote": "<exact words from transcript>",
      "signal": "<positive | negative | neutral>",
      "dimension": "<execution | systems_building | kpi_impact | change_management>",
      "interpretation": "<one sentence: what this quote reveals about the Fellow, including any bias detection>"
    }
  ],
  "kpiMapping": [
    {
      "kpi": "<kpi id from the 8 KPIs above>",
      "evidence": "<what the supervisor said that connects to this KPI>",
      "systemOrPersonal": "<system | personal>"
    }
  ],
  "gaps": [
    {
      "dimension": "<execution | systems_building | kpi_impact | change_management>",
      "detail": "<what was NOT mentioned and why it matters>"
    }
  ],
  "followUpQuestions": [
    {
      "question": "<specific question the intern should ask>",
      "targetGap": "<which dimension this targets>",
      "lookingFor": "<what answer would reveal>"
    }
  ]
}
`;

  try {
    const response = await axios.post(
      "http://localhost:11434/api/generate",
      {
        model: "llama3.2",
        prompt: prompt,
        stream: false,
      }
    );

    let parsed;
    try {
      // Strip any accidental markdown backticks
      const cleaned = response.data.response
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();
      parsed = JSON.parse(cleaned);
    } catch (parseError) {
      console.error("AI returned invalid JSON:", response.data.response);
      return res.status(500).json({
        error: "AI returned invalid JSON",
        raw: response.data.response
      });
    }

    res.json({
      data: parsed,
      complete: !!(
        parsed.score?.value &&
        parsed.evidence?.length &&
        parsed.kpiMapping?.length &&
        parsed.gaps?.length &&
        parsed.followUpQuestions?.length
      )
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to connect to Ollama" });
  }
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});