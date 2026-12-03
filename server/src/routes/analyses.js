const express = require("express");
const rateLimit = require("express-rate-limit");

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  keyGenerator: (req) => String(req.userId),
});
const auth = require("../middleware/auth");
const { queue } = require("../queue/queue");

module.exports = (pool) => {
  const router = express.Router();

  router.post("/", auth, limiter, async (req, res) => {
    const { resumeId, jobDescription } = req.body;
    if (!Number.isInteger(resumeId) || typeof jobDescription !== "string" || !jobDescription.trim()) {
      return res.status(400).json({ error: "Invalid input" });
    }

    const { rows } = await pool.query(
      "SELECT content FROM resumes WHERE id = $1 AND user_id = $2",
      [resumeId, req.userId]
    );
    if (!rows[0]) return res.status(404).json({ error: "Resume not found" });
            const cached = await pool.query(
      `SELECT a.id FROM analyses a
       JOIN resumes r ON r.id = a.resume_id
       WHERE r.user_id = $1 AND r.content = $2 AND a.job_description = $3
       AND a.status = 'done' AND a.result ? 'matchedSkills'
       ORDER BY a.id DESC LIMIT 1`,
      [req.userId, rows[0].content, jobDescription]
    );
    if (cached.rows[0]) {
      return res.json({ id: cached.rows[0].id, status: "done" });
    }
    const saved = await pool.query(
      "INSERT INTO analyses (resume_id, job_description) VALUES ($1, $2) RETURNING id",
      [resumeId, jobDescription]
    );
    const id = saved.rows[0].id;

    await queue.add(
      "analyze",
      { id, resume: rows[0].content, jobDescription },
      { attempts: 2, backoff: { type: "exponential", delay: 5000 } }
    );
    res.status(202).json({ id, status: "processing" });
  });

  router.get("/:id", auth, async (req, res) => {
    const { rows } = await pool.query(
      `SELECT a.id, a.status, a.result FROM analyses a
       JOIN resumes r ON r.id = a.resume_id
       WHERE a.id = $1 AND r.user_id = $2`,
      [Number(req.params.id) || 0, req.userId]
    );
    if (!rows[0]) return res.status(404).json({ error: "Not found" });
    res.json(rows[0]);
  });

  return router;
};