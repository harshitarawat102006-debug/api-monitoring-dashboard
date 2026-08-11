const mongoose = require("mongoose");

const incidentSchema = new mongoose.Schema(
  {
    monitor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Monitor",
      required: true,
    },
    startedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
    duration: {
      // in seconds, calculated once resolved
      type: Number,
      default: null,
    },
    cause: {
      type: String,
      default: "Unknown",
    },
    aiSummary: {
      type: String,
      default: null,
    },
    status: {
      type: String,
      enum: ["OPEN", "RESOLVED"],
      default: "OPEN",
    },
  },
  { timestamps: true }
);

incidentSchema.index({ monitor: 1, startedAt: -1 });

module.exports = mongoose.model("Incident", incidentSchema);
