const mongoose = require("mongoose");

const moodLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    mood: { type: String, required: true },
    emotion: { type: String },
    intensity: { type: Number, min: 0, max: 1, default: 0.5 },
    trigger: { type: String, maxlength: 500 },
    buddyState: { type: String, default: "idle" },
    note: { type: String, maxlength: 500 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("MoodLog", moodLogSchema);
