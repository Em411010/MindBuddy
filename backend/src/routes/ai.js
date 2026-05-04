const express = require("express");
const verifyToken = require("../middleware/auth");
const upload = require("../middleware/upload");
const { classifyEmotion } = require("../services/hfEmotion");
const { moderateText } = require("../services/openaiModeration");
const { generateRantSummary } = require("../services/openaiChat");
const { generateTTS } = require("../services/openaiTTS");

const router = express.Router();

// POST /api/ai/emotion
router.post("/emotion", verifyToken, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: "text is required" });
    const result = await classifyEmotion(text);
    res.json(result);
  } catch (error) {
    console.error("AI emotion error:", error);
    res.status(500).json({ error: "Emotion classification failed" });
  }
});

// POST /api/ai/moderate
router.post("/moderate", verifyToken, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: "text is required" });
    const result = await moderateText(text);
    res.json(result);
  } catch (error) {
    console.error("AI moderation error:", error);
    res.status(500).json({ error: "Moderation failed" });
  }
});

// POST /api/ai/rant-summary
router.post("/rant-summary", verifyToken, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || text.trim().length < 10) {
      return res.status(400).json({ error: "text is required and must be at least 10 characters" });
    }
    const summary = await generateRantSummary(text);
    res.json(summary);
  } catch (error) {
    console.error("Rant summary error:", error);
    res.status(500).json({ error: "Rant summary failed" });
  }
});

// POST /api/ai/tts
router.post("/tts", verifyToken, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: "text is required" });
    const audioUrl = await generateTTS(text);
    res.json({ audioUrl });
  } catch (error) {
    console.error("TTS error:", error);
    res.status(500).json({ error: "TTS generation failed" });
  }
});

module.exports = router;
