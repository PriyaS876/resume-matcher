const body = JSON.stringify({ email: "test@example.com", password: "test12345" });

async function run() {
  for (const path of ["register", "login"]) {
    const res = await fetch(`http://localhost:5000/auth/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
    });
    console.log(path, res.status, await res.json());
  }
}
run();