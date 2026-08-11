const cron = require("node-cron");
const Monitor = require("../models/Monitor");
const { performCheck } = require("./healthCheck");

// Keeps one active cron job per monitor in memory: { monitorId: cronTask }
const activeJobs = new Map();

const buildCronExpression = (frequencyMinutes) => {
  // every N minutes, e.g. */5 * * * *
  const n = Math.max(1, Math.round(frequencyMinutes));
  return `*/${n} * * * *`;
};

const scheduleMonitor = (monitor) => {
  unscheduleMonitor(monitor._id.toString());

  if (monitor.status === "PAUSED") return;

  const expression = buildCronExpression(monitor.frequency);
  const task = cron.schedule(expression, () => {
    performCheck(monitor._id).catch((err) => {
      console.error(`Health check failed for monitor ${monitor._id}:`, err.message);
    });
  });

  activeJobs.set(monitor._id.toString(), task);
  console.log(`Scheduled monitor "${monitor.name}" — checking every ${monitor.frequency}m`);
};

const unscheduleMonitor = (monitorId) => {
  const existing = activeJobs.get(monitorId.toString());
  if (existing) {
    existing.stop();
    activeJobs.delete(monitorId.toString());
  }
};

// Called once at server startup — resumes scheduling for every non-paused monitor
const initScheduler = async () => {
  const monitors = await Monitor.find({ status: { $ne: "PAUSED" } });
  monitors.forEach(scheduleMonitor);
  console.log(`Scheduler initialized — ${monitors.length} monitor(s) active`);
};

module.exports = { scheduleMonitor, unscheduleMonitor, initScheduler };
