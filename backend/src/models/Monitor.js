const mongoose = require("mongoose");

const monitorSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    url: {
      type: String,
      required: true,
      trim: true,
      match: [/^https?:\/\/.+/, "Monitor URL must be a valid http(s) URL"],
    },
    frequency: {
      // in minutes, minimum 1 per PRD constraint
      type: Number,
      required: true,
      min: 1,
      default: 5,
    },
    status: {
      type: String,
      enum: ["UP", "DOWN", "PAUSED", "PENDING"],
      default: "PENDING",
    },
    isPublic: {
      type: Boolean,
      default: false,
    },
    publicId: {
      // used for the no-login public status page route (FR-16)
      type: String,
      unique: true,
      sparse: true,
    },
    consecutiveFailures: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

monitorSchema.index({ user: 1 });

module.exports = mongoose.model("Monitor", monitorSchema);
