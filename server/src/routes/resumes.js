const express = require("express");
const multer = require("multer");
const { PDFParse } = require("pdf-parse");
const auth = require("../middleware/auth");

const upload = multer({ limits: { fileSize: 2 * 1024 * 1024 } });

module.exports = (pool) => {
  const router = express.Router();

  router.post("/", auth, upload.single("resume"), async (req, res) => {
    if (req.file?.mimetype !== "application/pdf") {
      return res.status(400).json({ error: "Upload a PDF" });
    }
    const parser = new PDFParse({ data: req.file.buffer });
    try {
      const { text } = await parser.getText();
      const result = await pool.query(
        "INSERT INTO resumes (user_id, content) VALUES ($1, $2) RETURNING id",
        [req.userId, text]
      );
      res.status(201).json({ id: result.rows[0].id, characters: text.length });
    } finally {
      await parser.destroy();
    }
  });

  return router;
};