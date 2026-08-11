const crypto = require("crypto");
const Monitor = require("../models/Monitor");
const Check = require("../models/Check");
const TeamMember = require("../models/TeamMember");
const { scheduleMonitor, unscheduleMonitor } = require("../services/scheduler");

// @route POST /api/monitors
const createMonitor = async (req, res, next) => {
  try {
    const { name, url, frequency, isPublic } = req.body;

    if (!name || !url) {
      return res.status(400).json({ message: "Name and URL are required" });
    }

    const monitor = await Monitor.create({
      user: req.user._id,
      name,
      url,
      frequency: frequency || 5,
      isPublic: !!isPublic,
      publicId: isPublic ? crypto.randomBytes(8).toString("hex") : undefined,
    });

    scheduleMonitor(monitor);

    res.status(201).json(monitor);
  } catch (error) {
    next(error);
  }
};

// @route GET /api/monitors
// Includes monitors owned by the user AND monitors shared by anyone who has
// added this user to their team (view-sharing).
const getMonitors = async (req, res, next) => {
  try {
    const sharedWith = await TeamMember.find({ member: req.user._id }).select("owner");
    const ownerIds = [req.user._id, ...sharedWith.map((tm) => tm.owner)];

    const monitors = await Monitor.find({ user: { $in: ownerIds } }).sort({ createdAt: -1 });

    const withSparklines = await Promise.all(
      monitors.map(async (monitor) => {
        const recent = await Check.find({ monitor: monitor._id }).sort({ timestamp: -1 }).limit(7);
        return { ...monitor.toObject(), sparkline: recent.reverse() };
      })
    );

    res.status(200).json(withSparklines);
  } catch (error) {
    next(error);
  }
};

// @route GET /api/monitors/:id
const getMonitorById = async (req, res, next) => {
  try {
    const monitor = await Monitor.findOne({ _id: req.params.id, user: req.user._id });
    if (!monitor) {
      return res.status(404).json({ message: "Monitor not found" });
    }
    res.status(200).json(monitor);
  } catch (error) {
    next(error);
  }
};

// @route PUT /api/monitors/:id
const updateMonitor = async (req, res, next) => {
  try {
    const monitor = await Monitor.findOne({ _id: req.params.id, user: req.user._id });
    if (!monitor) {
      return res.status(404).json({ message: "Monitor not found" });
    }

    const { name, url, frequency, isPublic } = req.body;

    if (name !== undefined) monitor.name = name;
    if (url !== undefined) monitor.url = url;
    if (frequency !== undefined) monitor.frequency = frequency;
    if (isPublic !== undefined) {
      monitor.isPublic = isPublic;
      if (isPublic && !monitor.publicId) {
        monitor.publicId = crypto.randomBytes(8).toString("hex");
      }
    }

    await monitor.save();
    scheduleMonitor(monitor);

    res.status(200).json(monitor);
  } catch (error) {
    next(error);
  }
};

// @route DELETE /api/monitors/:id
const deleteMonitor = async (req, res, next) => {
  try {
    const monitor = await Monitor.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!monitor) {
      return res.status(404).json({ message: "Monitor not found" });
    }

    unscheduleMonitor(monitor._id);
    await Check.deleteMany({ monitor: monitor._id });

    res.status(200).json({ message: "Monitor deleted" });
  } catch (error) {
    next(error);
  }
};

// @route PATCH /api/monitors/:id/pause
const togglePauseMonitor = async (req, res, next) => {
  try {
    const monitor = await Monitor.findOne({ _id: req.params.id, user: req.user._id });
    if (!monitor) {
      return res.status(404).json({ message: "Monitor not found" });
    }

    monitor.status = monitor.status === "PAUSED" ? "PENDING" : "PAUSED";
    await monitor.save();

    if (monitor.status === "PAUSED") {
      unscheduleMonitor(monitor._id);
    } else {
      scheduleMonitor(monitor);
    }

    res.status(200).json(monitor);
  } catch (error) {
    next(error);
  }
};

const computeUptime = async (monitorId, since) => {
  const total = await Check.countDocuments({ monitor: monitorId, timestamp: { $gte: since } });
  if (total === 0) return null;
  const successful = await Check.countDocuments({ monitor: monitorId, timestamp: { $gte: since }, success: true });
  return Math.round((successful / total) * 1000) / 10;
};

// @route GET /api/monitors/:id/checks
const getMonitorChecks = async (req, res, next) => {
  try {
    const monitor = await Monitor.findOne({ _id: req.params.id, user: req.user._id });
    if (!monitor) {
      return res.status(404).json({ message: "Monitor not found" });
    }

    const now = new Date();
    const day = new Date(now - 24 * 60 * 60 * 1000);
    const week = new Date(now - 7 * 24 * 60 * 60 * 1000);
    const month = new Date(now - 30 * 24 * 60 * 60 * 1000);

    const [uptimeDay, uptimeWeek, uptimeMonth, recentChecks] = await Promise.all([
      computeUptime(monitor._id, day),
      computeUptime(monitor._id, week),
      computeUptime(monitor._id, month),
      Check.find({ monitor: monitor._id }).sort({ timestamp: -1 }).limit(50),
    ]);

    res.status(200).json({
      uptime: { day: uptimeDay, week: uptimeWeek, month: uptimeMonth },
      checks: recentChecks.reverse(),
    });
  } catch (error) {
    next(error);
  }
};

// @route GET /api/monitors/trend?days=7
// Real daily uptime %, downtime %, and avg response time across all
// accessible monitors (own + team-shared) — powers the dashboard charts.
const getTrend = async (req, res, next) => {
  try {
    const sharedWith = await TeamMember.find({ member: req.user._id }).select("owner");
    const ownerIds = [req.user._id, ...sharedWith.map((tm) => tm.owner)];
    const monitors = await Monitor.find({ user: { $in: ownerIds } }).select("_id");
    const monitorIds = monitors.map((m) => m._id);

    const days = Math.min(30, Math.max(1, parseInt(req.query.days, 10) || 7));
    const since = new Date();
    since.setDate(since.getDate() - (days - 1));
    since.setHours(0, 0, 0, 0);

    const aggregated = await Check.aggregate([
      { $match: { monitor: { $in: monitorIds }, timestamp: { $gte: since } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$timestamp" } },
          total: { $sum: 1 },
          successful: { $sum: { $cond: ["$success", 1, 0] } },
          avgResponseTime: { $avg: "$responseTime" },
        },
      },
    ]);

    const byDate = new Map(aggregated.map((a) => [a._id, a]));
    const result = [];

    for (let i = 0; i < days; i++) {
      const d = new Date(since);
      d.setDate(since.getDate() + i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      const entry = byDate.get(key);

      if (entry && entry.total > 0) {
        const uptime = Math.round((entry.successful / entry.total) * 1000) / 10;
        result.push({
          day: label,
          uptime,
          downtime: Math.round((100 - uptime) * 10) / 10,
          responseTime: Math.round(entry.avgResponseTime || 0),
        });
      } else {
        result.push({ day: label, uptime: null, downtime: null, responseTime: null });
      }
    }

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createMonitor,
  getMonitors,
  getMonitorById,
  updateMonitor,
  deleteMonitor,
  togglePauseMonitor,
  getMonitorChecks,
  getTrend,
};

