const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const {
  createMonitor,
  getMonitors,
  getMonitorById,
  updateMonitor,
  deleteMonitor,
  togglePauseMonitor,
  getMonitorChecks,
  getTrend,
} = require("../controllers/monitorController");

router.post("/", protect, createMonitor);
router.get("/", protect, getMonitors);
router.get("/trend", protect, getTrend);
router.get("/:id", protect, getMonitorById);
router.get("/:id/checks", protect, getMonitorChecks);
router.put("/:id", protect, updateMonitor);
router.delete("/:id", protect, deleteMonitor);
router.patch("/:id/pause", protect, togglePauseMonitor);

module.exports = router;