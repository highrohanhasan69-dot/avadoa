// routes/banners.js
const express = require("express");
const router = express.Router();
const pool = require("../db");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const uploadsDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const sanitizeFilename = (name) =>
  name.replace(/[^a-zA-Z0-9.\-_]/g, "_").substring(0, 50);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) =>
    cb(null, Date.now() + "-" + sanitizeFilename(file.originalname)),
});
const uploadBanner = multer({ storage });

// ✅ সব ব্যানার পাওয়া
router.get("/", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM banners ORDER BY id ASC");
    res.json(result.rows);
  } catch (err) {
    console.error("❌ /banners error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ নতুন ব্যানার যোগ
router.post("/", uploadBanner.single("image"), async (req, res) => {
  try {
    if (!req.file)
      return res.status(400).json({ error: "Image required" });

    const image_url = `http://localhost:${process.env.PORT || 5000}/uploads/${req.file.filename}`;
    const { link } = req.body;
    const result = await pool.query(
      "INSERT INTO banners (image_url, link) VALUES ($1,$2) RETURNING *",
      [image_url, link]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error("❌ POST /banners error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
