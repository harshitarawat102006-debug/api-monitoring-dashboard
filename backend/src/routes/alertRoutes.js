const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const { createAlert, getAlerts, deleteAlert } = require("../controllers/alertController");

router.post("/", protect, createAlert);
router.get("/", protect, getAlerts);
router.delete("/:id", protect, deleteAlert);

module.exports = router;
