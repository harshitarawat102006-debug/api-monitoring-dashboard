const mongoose = require("mongoose");

const checkSchema = new mongoose.Schema({
  monitor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Monitor",
    required: true,
  },
  statusCode: {
    type: Number,
  },
  responseTime: {
    // milliseconds
    type: Number,
    required: true,
  },
  success: {
    type: Boolean,
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

// Risk Register mitigation: index on monitorId + timestamp for fast queries
checkSchema.index({ monitor: 1, timestamp: -1 });

module.exports = mongoose.model("Check", checkSchema);
