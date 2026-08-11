// Pure, side-effect-free logic extracted so it can be unit tested in
// isolation, without touching MongoDB or the network (PRD section 18:
// "Individual functions — uptime % calculation, failure-threshold logic").

// FR-15: uptime % calculation
const calculateUptimePercent = (total, successful) => {
    if (total === 0) return null;
    return Math.round((successful / total) * 1000) / 10;
};

// FR-10: a monitor is only marked DOWN after 2 consecutive failed checks
const DOWN_THRESHOLD = 2;
const isDownThreshold = (consecutiveFailures) => consecutiveFailures >= DOWN_THRESHOLD;

module.exports = { calculateUptimePercent, isDownThreshold, DOWN_THRESHOLD };