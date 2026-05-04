const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Invalid email format"],
    },
    passwordHash: { type: String, required: true },
    preferredLanguage: { type: String, default: "en" },
    buddyTone: {
      type: String,
      enum: ["gentle", "playful", "calm", "encouraging"],
      default: "gentle",
    },
    voiceEnabled: { type: Boolean, default: true },
    selectedDogSkin: { type: String, default: "default" },
    privacyPinEnabled: { type: Boolean, default: false },
    checkinStreak: { type: Number, default: 0 },
    lastCheckinDate: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
