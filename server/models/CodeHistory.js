const mongoose = require("mongoose");

const codeHistorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "Untitled Analysis",
    },
    language: {
      type: String,
      required: true,
      trim: true,
    },
    originalCode: {
      type: String,
      required: true,
    },
    analyzedCode: {
      type: String,
      default: "",
    },
    analysis: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    humanization: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    action: {
      type: String,
      enum: ["analyze", "humanize", "both"],
      default: "analyze",
    },
  },
  {
    timestamps: true,
  },
);

codeHistorySchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("CodeHistory", codeHistorySchema);
