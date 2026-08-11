const Alert = require("../models/Alert");
const Monitor = require("../models/Monitor");

// @route POST /api/alerts
// body: { monitorId, type: 'DISCORD'|'SLACK'|'EMAIL', webhookUrl?, email? }
const createAlert = async (req, res, next) => {
  try {
    const { monitorId, type, webhookUrl, email } = req.body;

    if (!monitorId || !type) {
      return res.status(400).json({ message: "monitorId and type are required" });
    }

    const monitor = await Monitor.findOne({ _id: monitorId, user: req.user._id });
    if (!monitor) {
      return res.status(404).json({ message: "Monitor not found" });
    }

    if ((type === "DISCORD" || type === "SLACK") && !webhookUrl) {
      return res.status(400).json({ message: "webhookUrl is required for Discord/Slack alerts" });
    }
    if (type === "EMAIL" && !email) {
      return res.status(400).json({ message: "email is required for Email alerts" });
    }

    const alert = await Alert.create({
      user: req.user._id,
      monitor: monitorId,
      type,
      webhookUrl,
      email,
    });

    res.status(201).json(alert);
  } catch (error) {
    next(error);
  }
};

// @route GET /api/alerts?monitorId=xxxx
const getAlerts = async (req, res, next) => {
  try {
    const filter = { user: req.user._id };
    if (req.query.monitorId) filter.monitor = req.query.monitorId;

    const alerts = await Alert.find(filter);
    res.status(200).json(alerts);
  } catch (error) {
    next(error);
  }
};

// @route DELETE /api/alerts/:id
const deleteAlert = async (req, res, next) => {
  try {
    const alert = await Alert.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!alert) {
      return res.status(404).json({ message: "Alert not found" });
    }
    res.status(200).json({ message: "Alert deleted" });
  } catch (error) {
    next(error);
  }
};

module.exports = { createAlert, getAlerts, deleteAlert };
