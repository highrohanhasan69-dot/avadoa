// routes/categories.js
const express = require("express");
const router = express.Router();
const pool = require("../db");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const categoryDir = path.join(__dirname, "../uploads/categories");
if (!fs.existsSync(categoryDir)) fs.mkdirSync(categoryDir, { recursive: true });

const sanitizeFilename = (name) =>
  name.replace(/[^a-zA-Z0-9.\-_]/g, "_").substring(0, 50);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, categoryDir),
  filename: (req, file, cb) =>
    cb(null, Date.now() + "-" + sanitizeFilename(file.originalname)),
});
const uploadCategory = multer({ storage });

// ✅ সব ক্যাটাগরি পাওয়া
router.get("/", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM categories ORDER BY id ASC");
    res.json(result.rows);
  } catch (err) {
    console.error("❌ GET /categories error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ নতুন ক্যাটাগরি যোগ
router.post("/", uploadCategory.single("image"), async (req, res) => {
  try {
    if (!req.file)
      return res.status(400).json({ error: "Image required" });

    const image_url = `http://localhost:${process.env.PORT || 5000}/uploads/categories/${req.file.filename}`;
    const { slug, name } = req.body;
    const result = await pool.query(
      "INSERT INTO categories (image_url, slug, name) VALUES ($1,$2,$3) RETURNING *",
      [image_url, slug, name]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error("❌ POST /categories error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
