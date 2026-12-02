const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { z } = require("zod");

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(72),
});

module.exports = (pool) => {
  const router = express.Router();
  const sign = (id) =>
    jwt.sign({ userId: id }, process.env.JWT_SECRET, { expiresIn: "1d" });

  router.post("/register", async (req, res) => {
    const input = schema.safeParse(req.body);
    if (!input.success) return res.status(400).json({ error: "Invalid email or password" });
    const { email, password } = input.data;

    const hash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      "INSERT INTO users (email, password_hash) VALUES ($1, $2) ON CONFLICT (email) DO NOTHING RETURNING id",
      [email.toLowerCase(), hash]
    );
    if (!result.rows[0]) return res.status(409).json({ error: "Email already registered" });
    res.status(201).json({ token: sign(result.rows[0].id) });
  });

  router.post("/login", async (req, res) => {
    const input = schema.safeParse(req.body);
    if (!input.success) return res.status(400).json({ error: "Invalid email or password" });
    const { email, password } = input.data;

    const result = await pool.query("SELECT * FROM users WHERE email = $1", [email.toLowerCase()]);
    const user = result.rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: "Wrong email or password" });
    }
    res.json({ token: sign(user.id) });
  });

  return router;
};