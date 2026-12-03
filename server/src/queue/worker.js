const { Worker } = require("bullmq");
const { connection } = require("./queue");
const analyze = require("../services/llm");

module.exports = (pool) => {
  const worker = new Worker(
    "analysis",
    async (job) => {
      const { id, resume, jobDescription } = job.data;
      const result = await analyze(resume, jobDescription);
      await pool.query("UPDATE analyses SET status = 'done', result = $1 WHERE id = $2", [result, id]);
    },
    { connection }
  );

  worker.on("failed", async (job, err) => {
    console.log("ANALYSIS ERROR:", err.message);
    if (job && job.attemptsMade >= job.opts.attempts) {
      await pool.query("UPDATE analyses SET status = 'failed', result = $1 WHERE id = $2", [
        { error: err.message.slice(0, 300) },
        job.data.id,
      ]);
    }
  });
};