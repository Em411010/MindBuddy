const mongoose = require("mongoose");

const chatMessageSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    role: { type: String, enum: ["user", "assistant"], required: true },
    content: { type: String, required: true, maxlength: 4000 },
    emotion: { type: String, default: "neutral" },
    sentiment: { type: String, enum: ["positive", "neutral", "negative"], default: "neutral" },
    intensity: { type: Number, min: 0, max: 1, default: 0.5 },
    buddyState: { type: String, default: "idle" },
    mode: {
      type: String,
      enum: ["normal", "rant", "checkin", "crisis"],
      default: "normal",
    },
    isCrisis: { type: Boolean, default: false },
    audioUrl: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ChatMessage", chatMessageSchema);
