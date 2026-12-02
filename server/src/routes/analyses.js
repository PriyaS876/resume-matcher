const express = require("express");
const auth = require("../middleware/auth");
const analyze = require("../services/llm");

module.exports = (pool) => {
  const router = express.Router();

  router.post("/", auth, async (req, res) => {
    const { resumeId, jobDescription } = req.body;
    if (!Number.isInteger(resumeId) || typeof jobDescription !== "string" || !jobDescription.trim()) {
      return res.status(400).json({ error: "Invalid input" });
    }
    const { rows } = await pool.query(
      "SELECT content FROM resumes WHERE id = $1 AND user_id = $2",
      [resumeId, req.userId]
    );
    if (!rows[0]) return res.status(404).json({ error: "Resume not found" });

    const result = await analyze(rows[0].content, jobDescription);
    await pool.query(
      "INSERT INTO analyses (resume_id, job_description, status, result) VALUES ($1, $2, 'done', $3)",
      [resumeId, jobDescription, result]
    );
    res.status(201).json(result);
  });

  return router;
};