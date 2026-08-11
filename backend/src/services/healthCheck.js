const axios = require("axios");
const Monitor = require("../models/Monitor");
const Check = require("../models/Check");
const Incident = require("../models/Incident");
const { getIO } = require("./socket");
const { sendAlert } = require("./alertService");
const { generateIncidentSummary } = require("./aiSummaryService");

const performCheck = async (monitorId) => {
  const monitor = await Monitor.findById(monitorId);
  if (!monitor || monitor.status === "PAUSED") return;

  const start = Date.now();
  let statusCode = null;
  let success = false;

  try {
    const response = await axios.get(monitor.url, {
      timeout: 10000,
      validateStatus: () => true,
    });
    statusCode = response.status;
    success = statusCode >= 200 && statusCode < 400;
  } catch (err) {
    success = false;
  }

  const responseTime = Date.now() - start;

  await Check.create({
    monitor: monitor._id,
    statusCode,
    responseTime,
    success,
    timestamp: new Date(),
  });

  let statusChanged = false;

  if (success) {
    if (monitor.status === "DOWN") {
      statusChanged = true;
      const openIncident = await Incident.findOne({ monitor: monitor._id, status: "OPEN" });
      if (openIncident) {
        openIncident.resolvedAt = new Date();
        openIncident.duration = Math.round((openIncident.resolvedAt - openIncident.startedAt) / 1000);
        openIncident.status = "RESOLVED";

        const summary = await generateIncidentSummary(monitor, openIncident);
        if (summary) {
          openIncident.aiSummary = summary;
        }

        await openIncident.save();
        await sendAlert(monitor, "UP", openIncident);
      }
    }
    monitor.consecutiveFailures = 0;
    monitor.status = "UP";
  } else {
    monitor.consecutiveFailures = (monitor.consecutiveFailures || 0) + 1;

    if (monitor.consecutiveFailures >= 2 && monitor.status !== "DOWN") {
      monitor.status = "DOWN";
      statusChanged = true;

      await Incident.create({
        monitor: monitor._id,
        startedAt: new Date(),
        cause: statusCode ? `HTTP ${statusCode}` : "Request timeout or unreachable",
        status: "OPEN",
      });

      await sendAlert(monitor, "DOWN");
    }
  }

  await monitor.save();

  const io = getIO();
  if (io) {
    io.emit("monitor:update", {
      _id: monitor._id,
      status: monitor.status,
      lastChecked: new Date(),
      responseTime,
      statusCode,
      statusChanged,
    });
  }

  return monitor;
};

module.exports = { performCheck };
