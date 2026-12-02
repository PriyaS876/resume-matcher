async function run() {
  const base = "http://localhost:5000";
  const headers = { "Content-Type": "application/json" };

  const login = await fetch(`${base}/auth/login`, {
    method: "POST",
    headers,
    body: JSON.stringify({ email: "test@example.com", password: "test12345" }),
  });
  const { token } = await login.json();

  const res = await fetch(`${base}/analyses`, {
    method: "POST",
    headers: { ...headers, Authorization: `Bearer ${token}` },
    body: JSON.stringify({ resumeId: 1, jobDescription: "SDE-1: React, Node.js, SQL, Docker, AWS" }),
  });
  console.log(res.status, await res.text());
}
run();