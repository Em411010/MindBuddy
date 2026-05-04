const express = require("express");
const verifyToken = require("../middleware/auth");
const JournalEntry = require("../models/JournalEntry");
const mongoose = require("mongoose");

const router = express.Router();

// POST /api/journal/save
router.post("/save", verifyToken, async (req, res) => {
  try {
    const { title, summary, originalText, mood, emotion, trigger, suggestion, buddyState } =
      req.body;

    if (!originalText) return res.status(400).json({ error: "originalText is required" });

    const entry = await JournalEntry.create({
      userId: req.userId,
      title: title?.trim().slice(0, 200),
      summary: summary?.trim().slice(0, 1000),
      originalText: originalText.trim().slice(0, 5000),
      mood,
      emotion,
      trigger: trigger?.trim().slice(0, 500),
      suggestion: suggestion?.trim().slice(0, 500),
      buddyState: buddyState || "idle",
    });

    res.status(201).json({ entry });
  } catch (error) {
    console.error("Journal save error:", error);
    res.status(500).json({ error: "Failed to save journal entry" });
  }
});

// GET /api/journal
router.get("/", verifyToken, async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 20, 50);
    const page = parseInt(req.query.page) || 1;

    const entries = await JournalEntry.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    const total = await JournalEntry.countDocuments({ userId: req.userId });
    res.json({ entries, total, page, limit });
  } catch (error) {
    console.error("Journal list error:", error);
    res.status(500).json({ error: "Failed to fetch journal entries" });
  }
});

// DELETE /api/journal/:id
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid entry ID" });
    }

    const entry = await JournalEntry.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId, // ensure ownership
    });

    if (!entry) return res.status(404).json({ error: "Entry not found" });
    res.json({ message: "Entry deleted" });
  } catch (error) {
    console.error("Journal delete error:", error);
    res.status(500).json({ error: "Failed to delete entry" });
  }
});

module.exports = router;
