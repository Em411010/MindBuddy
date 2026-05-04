const express = require("express");
const verifyToken = require("../middleware/auth");
const MoodLog = require("../models/MoodLog");
const User = require("../models/User");
const { mapEmotionToBuddyState } = require("../utils/emotionMapper");

const router = express.Router();

const VALID_MOODS = ["great", "okay", "tired", "stressed", "sad", "lonely"];

// POST /api/mood/checkin
router.post("/checkin", verifyToken, async (req, res) => {
  try {
    const { mood, note, trigger } = req.body;

    if (!mood || !VALID_MOODS.includes(mood)) {
      return res.status(400).json({ error: `mood must be one of: ${VALID_MOODS.join(", ")}` });
    }

    const emotionMap = {
      great: "joy",
      okay: "neutral",
      tired: "neutral",
      stressed: "fear",
      sad: "sadness",
      lonely: "sadness",
    };
    const emotion = emotionMap[mood] || "neutral";
    const buddyState = mapEmotionToBuddyState(emotion);

    const log = await MoodLog.create({
      userId: req.userId,
      mood,
      emotion,
      intensity: 0.6,
      trigger: trigger?.trim().slice(0, 500),
      buddyState,
      note: note?.trim().slice(0, 500),
    });

    // Update streak
    const user = await User.findById(req.userId);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const lastDate = user.lastCheckinDate ? new Date(user.lastCheckinDate) : null;
    if (lastDate) lastDate.setHours(0, 0, 0, 0);

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    let newStreak = user.checkinStreak || 0;
    if (!lastDate || lastDate < yesterday) {
      newStreak = 1; // Reset streak
    } else if (lastDate.getTime() === yesterday.getTime()) {
      newStreak += 1;
    }
    // If lastDate === today, don't change streak (already checked in today)

    await User.findByIdAndUpdate(req.userId, {
      checkinStreak: newStreak,
      lastCheckinDate: new Date(),
    });

    const celebrate = newStreak > 1 && newStreak % 3 === 0; // celebrate every 3 days
    res.status(201).json({ log, buddyState, checkinStreak: newStreak, celebrate });
  } catch (error) {
    console.error("Mood checkin error:", error);
    res.status(500).json({ error: "Failed to save check-in" });
  }
});

// GET /api/mood/weekly
router.get("/weekly", verifyToken, async (req, res) => {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const logs = await MoodLog.find({
      userId: req.userId,
      createdAt: { $gte: sevenDaysAgo },
    })
      .sort({ createdAt: 1 })
      .lean();

    // Aggregate stats
    const emotionCounts = {};
    const triggerCounts = {};
    logs.forEach((log) => {
      emotionCounts[log.emotion] = (emotionCounts[log.emotion] || 0) + 1;
      if (log.trigger) {
        triggerCounts[log.trigger] = (triggerCounts[log.trigger] || 0) + 1;
      }
    });

    const mostCommonEmotion = Object.entries(emotionCounts).sort((a, b) => b[1] - a[1])[0]?.[0];
    const topTriggers = Object.entries(triggerCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([trigger]) => trigger);

    const user = await User.findById(req.userId).select("checkinStreak").lean();

    res.json({ logs, mostCommonEmotion, topTriggers, checkinStreak: user?.checkinStreak || 0 });
  } catch (error) {
    console.error("Weekly mood error:", error);
    res.status(500).json({ error: "Failed to fetch weekly mood" });
  }
});

module.exports = router;
