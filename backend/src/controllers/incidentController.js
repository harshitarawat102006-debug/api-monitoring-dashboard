const Incident = require("../models/Incident");
const Monitor = require("../models/Monitor");

// @route GET /api/incidents
// Returns all incidents (open + resolved) across every monitor owned by this user
const getIncidents = async (req, res, next) => {
    try {
        const monitors = await Monitor.find({ user: req.user._id }).select("_id name url");
        const monitorIds = monitors.map((m) => m._id);
        const monitorMap = new Map(monitors.map((m) => [m._id.toString(), m]));

        const incidents = await Incident.find({ monitor: { $in: monitorIds } })
            .sort({ startedAt: -1 })
            .limit(100);

        const enriched = incidents.map((incident) => {
            const monitor = monitorMap.get(incident.monitor.toString());
            return {
                ...incident.toObject(),
                monitorName: monitor?.name || "Unknown monitor",
                monitorUrl: monitor?.url || "",
            };
        });

        res.status(200).json(enriched);
    } catch (error) {
        next(error);
    }
};

module.exports = { getIncidents };