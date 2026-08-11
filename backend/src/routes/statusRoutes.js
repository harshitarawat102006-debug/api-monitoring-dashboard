const express = require("express");
const router = express.Router();
const { getPublicStatus, getPublicStatusPage } = require("../controllers/statusController");

router.get("/:publicId/page", getPublicStatusPage);
router.get("/:publicId", getPublicStatus);

module.exports = router;