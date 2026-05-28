import { useState } from "react";

function App() {
  const [transcript, setTranscript] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const analyzeTranscript = async () => {

    if (!transcript.trim()) {
      alert("Please enter a transcript");
      return;
    }

    setLoading(true);

    try {

      const response = await fetch("http://localhost:5000/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          transcript,
        }),
      });

      const data = await response.json();

      setResult(data);

    } catch (error) {
      console.error(error);
      alert("Something went wrong");
    }

    setLoading(false);
  };

  return (
    <div style={{ padding: "20px", fontFamily: "Arial" }}>

      <h1>Supervisor Feedback Analyzer</h1>

      <p>
        AI-generated draft. Human review required.
      </p>

      <textarea
        rows="10"
        cols="80"
        placeholder="Paste supervisor transcript here..."
        value={transcript}
        onChange={(e) => setTranscript(e.target.value)}
      />

      <br />
      <br />

      <button onClick={analyzeTranscript}>
        {loading ? "Analyzing..." : "Run Analysis"}
      </button>

      <br />
      <br />

      {result && (

        <div>

          <h2>Evidence</h2>

          {result.data.evidence.map((item, index) => (
            <div key={index}>

              <p>
                <strong>Quote:</strong> {item.quote}
              </p>

              <p>
                <strong>Sentiment:</strong> {item.sentiment}
              </p>

              <hr />

            </div>
          ))}

          <h2>Score</h2>

          <p>
            <strong>Value:</strong> {result.data.score.value}
          </p>

          <p>
            <strong>Reason:</strong> {result.data.score.reason}
          </p>

          <h2>Gaps</h2>

          <ul>
            {result.data.gaps.map((gap, index) => (
              <li key={index}>{gap}</li>
            ))}
          </ul>

          <h2>Follow-up Questions</h2>

          <ul>
            {result.data.questions.map((question, index) => (
              <li key={index}>{question}</li>
            ))}
          </ul>

          <h2>Status</h2>

          <p>
            {result.complete
              ? "Complete analysis"
              : "Partial analysis"}
          </p>

        </div>

      )}

    </div>
  );
}

export default App;