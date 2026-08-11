const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const { inviteMember, getTeam, removeMember } = require("../controllers/teamController");

router.post("/invite", protect, inviteMember);
router.get("/", protect, getTeam);
router.delete("/:id", protect, removeMember);

module.exports = router;