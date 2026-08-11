const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const { getIncidents } = require("../controllers/incidentController");

router.get("/", protect, getIncidents);

module.exports = router;