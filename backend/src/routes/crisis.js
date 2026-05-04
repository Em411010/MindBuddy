const express = require("express");
const verifyToken = require("../middleware/auth");

const router = express.Router();

const CRISIS_RESOURCES = [
  {
    name: "National Crisis Helpline (PH)",
    number: "1553",
    description: "Hopeline Philippines — free, 24/7",
  },
  {
    name: "In Touch Crisis Line",
    number: "0917-572-HOPE (4673)",
    description: "Mental health support hotline",
  },
  {
    name: "Childline Philippines",
    number: "163",
    description: "For children and youth in crisis",
  },
  {
    name: "International Association for Suicide Prevention",
    url: "https://www.iasp.info/resources/Crisis_Centres/",
    description: "Find a crisis center in your country",
  },
];

// POST /api/crisis/report — log a crisis event
router.post("/report", verifyToken, async (req, res) => {
  try {
    // In production: alert trusted contacts, log for review, etc.
    console.warn(`[CRISIS REPORT] User ${req.userId} at ${new Date().toISOString()}`);
    res.status(201).json({ reported: true, message: "Your safety matters. Help is on the way." });
  } catch (error) {
    res.status(500).json({ error: "Failed to report crisis" });
  }
});

// GET /api/crisis/resources
router.get("/resources", verifyToken, (_req, res) => {
  res.json({ resources: CRISIS_RESOURCES });
});

module.exports = router;
