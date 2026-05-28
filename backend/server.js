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

  // Guardrail 1: reject empty input
  if (!transcript || transcript.trim() === "") {
    return res.status(400).json({ error: "Transcript is required" });
  }

  const prompt = `
You are an AI assessment assistant analyzing a supervisor's transcript of a fellow.

Return ONLY a valid JSON object. No explanation. No text outside JSON.
Do NOT leave any field empty. Every field must have a value.
Do NOT invent facts. Only use what is in the transcript.

JSON format you must return:
{
  "evidence": [
    { "quote": "exact words from transcript", "sentiment": "positive or negative or neutral" }
  ],
  "score": {
    "value": <integer 1-10>,
    "reason": "one sentence justification based only on transcript"
  },
  "gaps": ["what was NOT mentioned but matters for assessment"],
  "questions": ["follow-up questions a reviewer should ask"]
}

Transcript:
"${transcript}"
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

    // Guardrail 2: try parsing the AI response as JSON
    let parsed;
    try {
      parsed = JSON.parse(response.data.response);
    } catch (parseError) {
      console.error("AI returned invalid JSON:", response.data.response);
      return res.status(500).json({
        error: "AI returned invalid JSON",
        raw: response.data.response
      });
    }

    // Return best possible output with completeness flag
    res.json({
      data: parsed,
      complete: !!(
        parsed.evidence?.length &&
        parsed.score?.value &&
        parsed.gaps?.length &&
        parsed.questions?.length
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