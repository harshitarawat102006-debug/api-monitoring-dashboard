const mongoose = require("mongoose");

const alertSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    monitor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Monitor",
      required: true,
    },
    type: {
      type: String,
      enum: ["SLACK", "DISCORD", "EMAIL"],
      required: true,
    },
    webhookUrl: {
      // used for Slack / Discord
      type: String,
    },
    email: {
      // used for Email channel
      type: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Alert", alertSchema);
