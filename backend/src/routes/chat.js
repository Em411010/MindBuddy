const express = require("express");
const verifyToken = require("../middleware/auth");
const upload = require("../middleware/upload");
const ChatMessage = require("../models/ChatMessage");
const User = require("../models/User");
const { generateBuddyResponse } = require("../services/openaiChat");
const { moderateText } = require("../services/openaiModeration");
const { classifyEmotion } = require("../services/hfEmotion");
const { classifySentiment } = require("../services/hfSentiment");
const { transcribeAudio } = require("../services/hfWhisper");
const { detectCrisis } = require("../utils/crisisDetector");
const { mapEmotionToBuddyState } = require("../utils/emotionMapper");
const fs = require("fs");

const router = express.Router();

/**
 * Core AI pipeline: moderate → crisis check → emotion → sentiment → GPT response
 */
async function runAIPipeline(text, userId) {
  const [modResult, emotionResult, sentimentResult] = await Promise.all([
    moderateText(text),
    classifyEmotion(text),
    classifySentiment(text),
  ]);

  const isCrisis = detectCrisis(text, modResult);
  const emotion = emotionResult.emotion;
  const sentiment = sentimentResult.sentiment;
  const intensity = emotionResult.score;
  const buddyState = mapEmotionToBuddyState(emotion, isCrisis);

  return { modResult, isCrisis, emotion, sentiment, intensity, buddyState };
}

// POST /api/chat/message
router.post("/message", verifyToken, async (req, res) => {
  try {
    const { content, mode } = req.body;
    if (!content || typeof content !== "string") {
      return res.status(400).json({ error: "content is required" });
    }

    const user = await User.findById(req.userId).select("buddyTone name");
    const { isCrisis, emotion, sentiment, intensity, buddyState } = await runAIPipeline(
      content,
      req.userId
    );

    // Save user message
    await ChatMessage.create({
      userId: req.userId,
      role: "user",
      content,
      emotion,
      sentiment,
      intensity,
      buddyState,
      mode: isCrisis ? "crisis" : mode || "normal",
      isCrisis,
    });

    if (isCrisis) {
      const crisisMsg = await ChatMessage.create({
        userId: req.userId,
        role: "assistant",
        content:
          "I'm really worried about you right now. You matter so much, and you deserve real support. Please reach out to someone you trust or contact an emergency helpline. I'm right here with you.",
        emotion: "crisis",
        sentiment: "negative",
        intensity: 1,
        buddyState: "crisis_alert",
        mode: "crisis",
        isCrisis: true,
      });
      return res.json({
        reply: crisisMsg.content,
        emotion: "crisis",
        sentiment: "negative",
        intensity: 1,
        buddyState: "crisis_alert",
        isCrisis: true,
        messageId: crisisMsg._id,
      });
    }

    // Fetch last 10 messages for context
    const history = await ChatMessage.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();
    const contextMessages = history.reverse().map((m) => ({ role: m.role, content: m.content }));

    const reply = await generateBuddyResponse(contextMessages, user?.buddyTone || "gentle");

    const assistantMsg = await ChatMessage.create({
      userId: req.userId,
      role: "assistant",
      content: reply,
      emotion,
      sentiment,
      intensity,
      buddyState,
      mode: mode || "normal",
      isCrisis: false,
    });

    res.json({
      reply,
      emotion,
      sentiment,
      intensity,
      buddyState,
      isCrisis: false,
      messageId: assistantMsg._id,
    });
  } catch (error) {
    console.error("Chat message error:", error);
    res.status(500).json({ error: "Failed to process message" });
  }
});

// POST /api/chat/voice
router.post("/voice", verifyToken, upload.single("audio"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "Audio file is required" });

  try {
    const transcript = await transcribeAudio(req.file.path);

    // Clean up audio file after transcription
    fs.unlink(req.file.path, () => {});

    if (!transcript || transcript.trim().length === 0) {
      return res.status(400).json({ error: "Could not transcribe audio" });
    }

    // Re-use text message pipeline
    req.body.content = transcript;
    req.body.mode = req.body.mode || "normal";

    // Forward to same logic — proxy internally
    const user = await User.findById(req.userId).select("buddyTone");
    const { isCrisis, emotion, sentiment, intensity, buddyState } = await runAIPipeline(
      transcript,
      req.userId
    );

    await ChatMessage.create({
      userId: req.userId,
      role: "user",
      content: transcript,
      emotion,
      sentiment,
      intensity,
      buddyState,
      mode: isCrisis ? "crisis" : "normal",
      isCrisis,
    });

    if (isCrisis) {
      return res.json({
        transcript,
        reply:
          "I'm really worried about you right now. You matter so much, and you deserve real support.",
        emotion: "crisis",
        buddyState: "crisis_alert",
        isCrisis: true,
      });
    }

    const history = await ChatMessage.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();
    const contextMessages = history.reverse().map((m) => ({ role: m.role, content: m.content }));
    const reply = await generateBuddyResponse(contextMessages, user?.buddyTone || "gentle");

    await ChatMessage.create({
      userId: req.userId,
      role: "assistant",
      content: reply,
      emotion,
      sentiment,
      intensity,
      buddyState,
      mode: "normal",
    });

    res.json({ transcript, reply, emotion, sentiment, intensity, buddyState, isCrisis: false });
  } catch (error) {
    console.error("Voice chat error:", error);
    if (req.file?.path) fs.unlink(req.file.path, () => {});
    res.status(500).json({ error: "Failed to process voice message" });
  }
});

// GET /api/chat/history
router.get("/history", verifyToken, async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);
    const page = parseInt(req.query.page) || 1;
    const skip = (page - 1) * limit;

    const messages = await ChatMessage.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    res.json({ messages: messages.reverse(), page, limit });
  } catch (error) {
    console.error("Chat history error:", error);
    res.status(500).json({ error: "Failed to fetch history" });
  }
});

module.exports = router;
