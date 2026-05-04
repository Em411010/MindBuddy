const mongoose = require("mongoose");

const journalEntrySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, trim: true, maxlength: 200 },
    summary: { type: String, maxlength: 1000 },
    originalText: { type: String, required: true, maxlength: 5000 },
    mood: { type: String },
    emotion: { type: String },
    trigger: { type: String, maxlength: 500 },
    suggestion: { type: String, maxlength: 500 },
    buddyState: { type: String, default: "idle" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("JournalEntry", journalEntrySchema);
