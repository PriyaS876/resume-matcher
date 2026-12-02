const fs = require("fs");

async function run() {
  const base = "http://localhost:5000";
  const login = await fetch(`${base}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "test@example.com", password: "test12345" }),
  });
  const { token } = await login.json();

  const form = new FormData();
  form.append("resume", new Blob([fs.readFileSync("resume.pdf")], { type: "application/pdf" }), "resume.pdf");

  const res = await fetch(`${base}/resumes`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  console.log(res.status, await res.json());
}
run();