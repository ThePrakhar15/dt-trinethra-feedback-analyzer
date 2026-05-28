import { useState } from "react";

const styles = {
  app: { maxWidth: "900px", margin: "0 auto", padding: "24px", fontFamily: "Arial, sans-serif", color: "#1a1a1a" },
  header: { borderBottom: "2px solid #e0e0e0", paddingBottom: "16px", marginBottom: "24px" },
  title: { fontSize: "24px", fontWeight: "bold", margin: "0 0 4px 0" },
  subtitle: { fontSize: "13px", color: "#e65100", background: "#fff3e0", padding: "4px 10px", borderRadius: "4px", display: "inline-block" },
  textarea: { width: "100%", padding: "12px", fontSize: "14px", border: "1px solid #ccc", borderRadius: "6px", resize: "vertical", boxSizing: "border-box", fontFamily: "Arial" },
  button: { padding: "10px 24px", background: "#1565c0", color: "white", border: "none", borderRadius: "6px", fontSize: "15px", cursor: "pointer", marginTop: "12px" },
  buttonDisabled: { padding: "10px 24px", background: "#90a4ae", color: "white", border: "none", borderRadius: "6px", fontSize: "15px", cursor: "not-allowed", marginTop: "12px" },
  section: { background: "#f9f9f9", border: "1px solid #e0e0e0", borderRadius: "8px", padding: "16px", marginBottom: "16px" },
  sectionTitle: { fontSize: "16px", fontWeight: "bold", marginBottom: "12px", color: "#1565c0" },
  scoreBox: { display: "flex", gap: "16px", flexWrap: "wrap" },
  scoreValue: { fontSize: "48px", fontWeight: "bold", color: "#1565c0", lineHeight: 1 },
  scoreMeta: { flex: 1 },
  label: { fontSize: "18px", fontWeight: "bold" },
  band: { fontSize: "13px", color: "#666", marginBottom: "8px" },
  justification: { fontSize: "14px", lineHeight: "1.6" },
  confidence: { display: "inline-block", padding: "2px 8px", borderRadius: "4px", fontSize: "12px", marginTop: "8px" },
  evidenceCard: { background: "white", border: "1px solid #e0e0e0", borderRadius: "6px", padding: "12px", marginBottom: "8px" },
  quote: { fontSize: "14px", fontStyle: "italic", marginBottom: "6px", color: "#333" },
  tagRow: { display: "flex", gap: "8px", marginBottom: "4px", flexWrap: "wrap" },
  tag: { fontSize: "11px", padding: "2px 8px", borderRadius: "12px", fontWeight: "bold" },
  interpretation: { fontSize: "13px", color: "#555", marginTop: "6px" },
  kpiCard: { background: "white", border: "1px solid #e0e0e0", borderRadius: "6px", padding: "10px", marginBottom: "8px" },
  gapCard: { background: "white", border: "1px solid #ffe0b2", borderRadius: "6px", padding: "10px", marginBottom: "8px", borderLeft: "4px solid #ff9800" },
  questionCard: { background: "white", border: "1px solid #e0e0e0", borderRadius: "6px", padding: "10px", marginBottom: "8px" },
  complete: { display: "inline-block", padding: "4px 12px", borderRadius: "4px", fontSize: "13px", fontWeight: "bold" },
};

const getSignalColor = (signal) => {
  if (signal === "positive") return { background: "#e8f5e9", color: "#2e7d32" };
  if (signal === "negative") return { background: "#ffebee", color: "#c62828" };
  return { background: "#f5f5f5", color: "#555" };
};

const getConfidenceColor = (confidence) => {
  if (confidence === "high") return { background: "#e8f5e9", color: "#2e7d32" };
  if (confidence === "medium") return { background: "#fff8e1", color: "#f57f17" };
  return { background: "#ffebee", color: "#c62828" };
};

const getDimensionColor = (dimension) => {
  const map = {
    execution: { background: "#e3f2fd", color: "#1565c0" },
    systems_building: { background: "#f3e5f5", color: "#6a1b9a" },
    kpi_impact: { background: "#e8f5e9", color: "#2e7d32" },
    change_management: { background: "#fff3e0", color: "#e65100" },
  };
  return map[dimension] || { background: "#f5f5f5", color: "#555" };
};

function App() {
  const [transcript, setTranscript] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const analyzeTranscript = async () => {
    if (!transcript.trim()) {
      alert("Please enter a transcript");
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const response = await fetch("http://localhost:5000/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Something went wrong");
      } else {
        setResult(data);
      }
    } catch (err) {
      setError("Could not connect to backend. Is the server running?");
    }
    setLoading(false);
  };

  const d = result?.data;

  return (
    <div style={styles.app}>

      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.title}>Trinethra — Supervisor Feedback Analyzer</h1>
        <span style={styles.subtitle}>⚠ AI-generated draft. Human review required before finalizing.</span>
      </div>

      {/* Input */}
      <textarea
        rows="10"
        placeholder="Paste supervisor transcript here..."
        value={transcript}
        onChange={(e) => setTranscript(e.target.value)}
        style={styles.textarea}
      />
      <br />
      <button
        onClick={analyzeTranscript}
        disabled={loading}
        style={loading ? styles.buttonDisabled : styles.button}
      >
        {loading ? "Analyzing... (this may take 30-60 seconds)" : "Run Analysis"}
      </button>

      {/* Error */}
      {error && (
        <div style={{ background: "#ffebee", border: "1px solid #ef9a9a", borderRadius: "6px", padding: "12px", marginTop: "16px", color: "#c62828" }}>
          {error}
        </div>
      )}

      {/* Results */}
      {d && (
        <div style={{ marginTop: "24px" }}>

          {/* Score */}
          <div style={styles.section}>
            <div style={styles.sectionTitle}>Score</div>
            <div style={styles.scoreBox}>
              <div style={styles.scoreValue}>{d.score.value}<span style={{ fontSize: "20px", color: "#999" }}>/10</span></div>
              <div style={styles.scoreMeta}>
                <div style={styles.label}>{d.score.label}</div>
                <div style={styles.band}>{d.score.band}</div>
                <span style={{ ...styles.confidence, ...getConfidenceColor(d.score.confidence) }}>
                  Confidence: {d.score.confidence}
                </span>
                <p style={styles.justification}>{d.score.justification}</p>
              </div>
            </div>
          </div>

          {/* Evidence */}
          <div style={styles.section}>
            <div style={styles.sectionTitle}>Extracted Evidence ({d.evidence.length} quotes)</div>
            {d.evidence.map((item, i) => (
              <div key={i} style={styles.evidenceCard}>
                <div style={styles.quote}>"{item.quote}"</div>
                <div style={styles.tagRow}>
                  <span style={{ ...styles.tag, ...getSignalColor(item.signal) }}>{item.signal}</span>
                  <span style={{ ...styles.tag, ...getDimensionColor(item.dimension) }}>{item.dimension}</span>
                </div>
                <div style={styles.interpretation}>{item.interpretation}</div>
              </div>
            ))}
          </div>

          {/* KPI Mapping */}
          <div style={styles.section}>
            <div style={styles.sectionTitle}>KPI Mapping</div>
            {d.kpiMapping.map((item, i) => (
              <div key={i} style={styles.kpiCard}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong style={{ textTransform: "uppercase", fontSize: "13px", color: "#1565c0" }}>{item.kpi}</strong>
                  <span style={{ ...styles.tag, background: item.systemOrPersonal === "system" ? "#e8f5e9" : "#fff3e0", color: item.systemOrPersonal === "system" ? "#2e7d32" : "#e65100" }}>
                    {item.systemOrPersonal}
                  </span>
                </div>
                <div style={{ fontSize: "13px", color: "#555", marginTop: "4px" }}>{item.evidence}</div>
              </div>
            ))}
          </div>

          {/* Gaps */}
          <div style={styles.section}>
            <div style={styles.sectionTitle}>Gaps in Assessment</div>
            {d.gaps.map((gap, i) => (
              <div key={i} style={styles.gapCard}>
                <strong style={{ fontSize: "13px", textTransform: "uppercase", color: "#e65100" }}>{gap.dimension}</strong>
                <div style={{ fontSize: "13px", color: "#555", marginTop: "4px" }}>{gap.detail}</div>
              </div>
            ))}
          </div>

          {/* Follow-up Questions */}
          <div style={styles.section}>
            <div style={styles.sectionTitle}>Suggested Follow-up Questions</div>
            {d.followUpQuestions.map((q, i) => (
              <div key={i} style={styles.questionCard}>
                <div style={{ fontSize: "14px", fontWeight: "bold", marginBottom: "4px" }}>Q{i + 1}: {q.question}</div>
                <div style={styles.tagRow}>
                  <span style={{ ...styles.tag, ...getDimensionColor(q.targetGap) }}>Gap: {q.targetGap}</span>
                </div>
                <div style={{ fontSize: "13px", color: "#555", marginTop: "4px" }}>Looking for: {q.lookingFor}</div>
              </div>
            ))}
          </div>

          {/* Status */}
          <div style={{ textAlign: "right" }}>
            <span style={{ ...styles.complete, background: result.complete ? "#e8f5e9" : "#fff3e0", color: result.complete ? "#2e7d32" : "#e65100" }}>
              {result.complete ? "✓ Complete Analysis" : "⚠ Partial Analysis — some fields missing"}
            </span>
          </div>

        </div>
      )}
    </div>
  );
}

export default App;