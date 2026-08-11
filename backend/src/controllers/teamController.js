const User = require("../models/User");
const TeamMember = require("../models/TeamMember");

const inviteMember = async (req, res, next) => {
    try {
        const { email, role } = req.body;
        if (!email) return res.status(400).json({ message: "Email is required" });

        if (email.toLowerCase() === req.user.email.toLowerCase()) {
            return res.status(400).json({ message: "You can't invite yourself" });
        }

        const targetUser = await User.findOne({ email: email.toLowerCase() });
        if (!targetUser) {
            return res
                .status(404)
                .json({ message: "No account found with that email. They need to sign up first." });
        }

        const existing = await TeamMember.findOne({ owner: req.user._id, member: targetUser._id });
        if (existing) {
            return res.status(400).json({ message: "This person is already on your team." });
        }

        const teamMember = await TeamMember.create({
            owner: req.user._id,
            member: targetUser._id,
            role: role === "admin" ? "admin" : "viewer",
        });

        const populated = await teamMember.populate("member", "name email");
        res.status(201).json(populated);
    } catch (error) {
        next(error);
    }
};

const getTeam = async (req, res, next) => {
    try {
        const members = await TeamMember.find({ owner: req.user._id }).populate("member", "name email");
        res.status(200).json(members);
    } catch (error) {
        next(error);
    }
};

const removeMember = async (req, res, next) => {
    try {
        const member = await TeamMember.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
        if (!member) return res.status(404).json({ message: "Team member not found" });
        res.status(200).json({ message: "Removed from team" });
    } catch (error) {
        next(error);
    }
};

module.exports = { inviteMember, getTeam, removeMember };