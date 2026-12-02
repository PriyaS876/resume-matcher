require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

app.use(cors());
app.use(express.json());
app.use("/auth", require("./routes/auth")(pool));
app.use("/resumes", require("./routes/resumes")(pool));
app.use("/analyses", require("./routes/analyses")(pool));

app.get("/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ ok: true, db: "connected" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false });
  }
});
require("./queue/worker")(pool);
app.listen(process.env.PORT, () => console.log("Server started"));