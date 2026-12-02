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
    const { id } = await res.json();
  console.log(res.status, id);

  for (let i = 0; i < 20; i++) {
    await new Promise((r) => setTimeout(r, 3000));
    const check = await fetch(`${base}/analyses/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await check.json();
    console.log(data);
    if (data.status !== "processing") break;
  }
}
run();