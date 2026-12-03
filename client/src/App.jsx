import { useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

async function api(path, options) {
  const res = await fetch(API + path, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export default function App() {
  const [token, setToken] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [file, setFile] = useState(null);
  const [job, setJob] = useState("");
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function auth(type) {
    setMessage("");
    try {
      const data = await api(`/auth/${type}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      setToken(data.token);
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function analyze() {
    if (!file || !job.trim()) return setMessage("PDF aur job description dono dein");
    setBusy(true);
    setResult(null);
    setMessage("Processing...");
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const form = new FormData();
      form.append("resume", file);
      const resume = await api("/resumes", { method: "POST", headers, body: form });
      const { id } = await api("/analyses", {
        method: "POST",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({ resumeId: resume.id, jobDescription: job }),
      });
      for (let i = 0; i < 30; i++) {
        const data = await api(`/analyses/${id}`, { headers });
        if (data.status === "done") {
          setResult(data.result);
          return setMessage("");
        }
                if (data.status === "failed") throw new Error("Analysis failed: " + (data.result?.error || "unknown"));
        await new Promise((r) => setTimeout(r, 2000));
      }
      throw new Error("Zyada time lag raha hai, baad mein try karein");
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main style={{ maxWidth: 600, margin: "40px auto", padding: 16, display: "grid", gap: 12 }}>
      <h1>ResumeMatch</h1>
      {!token ? (
        <>
          <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input type="password" placeholder="Password (8+ characters)" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button onClick={() => auth("login")}>Login</button>
          <button onClick={() => auth("register")}>Register</button>
        </>
      ) : (
        <>
          <input type="file" accept="application/pdf" onChange={(e) => setFile(e.target.files[0])} />
          <textarea rows="8" placeholder="Job description" value={job} onChange={(e) => setJob(e.target.value)} />
          <button disabled={busy} onClick={analyze}>Analyze</button>
          <button onClick={() => { setToken(""); setResult(null); }}>Logout</button>
        </>
      )}
      <p>{message}</p>
      {result && (
        <section>
          <h2>Score: {result.score}%</h2>
          <p><b>Matched:</b> {result.matchedSkills?.join(", ")}</p>
          <p><b>Missing:</b> {result.missingSkills.join(", ")}</p>
          <ul>{result.suggestions.map((s) => <li key={s}>{s}</li>)}</ul>
        </section>
      )}
    </main>
  );
}