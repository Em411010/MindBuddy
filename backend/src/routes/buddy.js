const express = require("express");
const verifyToken = require("../middleware/auth");
const User = require("../models/User");
const ChatMessage = require("../models/ChatMessage");

const router = express.Router();

// GET /api/buddy/state — get user's last buddy state
router.get("/state", verifyToken, async (req, res) => {
  try {
    const lastMsg = await ChatMessage.findOne({ userId: req.userId })
      .sort({ createdAt: -1 })
      .select("buddyState")
      .lean();
    res.json({ buddyState: lastMsg?.buddyState || "idle" });
  } catch (error) {
    res.status(500).json({ error: "Failed to get buddy state" });
  }
});

// PUT /api/buddy/skin
router.put("/skin", verifyToken, async (req, res) => {
  try {
    const { skin } = req.body;
    if (!skin) return res.status(400).json({ error: "skin is required" });
    const user = await User.findByIdAndUpdate(
      req.userId,
      { selectedDogSkin: skin },
      { new: true }
    ).select("selectedDogSkin");
    res.json({ selectedDogSkin: user.selectedDogSkin });
  } catch (error) {
    res.status(500).json({ error: "Failed to update skin" });
  }
});

// POST /api/buddy/reaction
router.post("/reaction", verifyToken, async (req, res) => {
  try {
    const { trigger, buddyState } = req.body;
    // Log a reaction event — can be extended with analytics
    res.json({ acknowledged: true, trigger, buddyState });
  } catch (error) {
    res.status(500).json({ error: "Failed to log reaction" });
  }
});

module.exports = router;
