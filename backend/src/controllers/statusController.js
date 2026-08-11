const Monitor = require("../models/Monitor");
const Check = require("../models/Check");

const getPublicStatus = async (req, res, next) => {
    try {
        const monitor = await Monitor.findOne({ publicId: req.params.publicId, isPublic: true });
        if (!monitor) {
            return res.status(404).json({ message: "Status page not found" });
        }

        const now = new Date();
        const day = new Date(now - 24 * 60 * 60 * 1000);
        const week = new Date(now - 7 * 24 * 60 * 60 * 1000);

        const [totalDay, successDay, totalWeek, successWeek, recentChecks] = await Promise.all([
            Check.countDocuments({ monitor: monitor._id, timestamp: { $gte: day } }),
            Check.countDocuments({ monitor: monitor._id, timestamp: { $gte: day }, success: true }),
            Check.countDocuments({ monitor: monitor._id, timestamp: { $gte: week } }),
            Check.countDocuments({ monitor: monitor._id, timestamp: { $gte: week }, success: true }),
            Check.find({ monitor: monitor._id }).sort({ timestamp: -1 }).limit(30),
        ]);

        res.status(200).json({
            name: monitor.name,
            status: monitor.status,
            uptimeDay: totalDay > 0 ? Math.round((successDay / totalDay) * 1000) / 10 : null,
            uptimeWeek: totalWeek > 0 ? Math.round((successWeek / totalWeek) * 1000) / 10 : null,
            recentChecks: recentChecks.reverse().map((c) => ({
                timestamp: c.timestamp,
                success: c.success,
                responseTime: c.responseTime,
            })),
        });
    } catch (error) {
        next(error);
    }
};

const escapeHtml = (str = "") =>
    str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const getPublicStatusPage = async (req, res, next) => {
    try {
        const monitor = await Monitor.findOne({ publicId: req.params.publicId, isPublic: true });
        const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";

        if (!monitor) {
            res.set("Content-Type", "text/html");
            return res.status(404).send(`<!DOCTYPE html>
<html><head><title>Status page not found — Wakeful</title></head>
<body><p>This status page doesn't exist or is private.</p></body></html>`);
        }

        const statusLabel =
            monitor.status === "UP" ? "Operational" : monitor.status === "DOWN" ? "Down" : "Paused";
        const title = escapeHtml(`${monitor.name} — Status: ${statusLabel}`);
        const description = escapeHtml(
            `Live status for ${monitor.name}, monitored by Wakeful. Current status: ${statusLabel}.`
        );
        const pageUrl = `${clientUrl}/status/${monitor.publicId}`;

        res.set("Content-Type", "text/html");
        res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${title}</title>
  <meta name="description" content="${description}" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${description}" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${pageUrl}" />
  <meta name="twitter:card" content="summary" />
  <meta name="twitter:title" content="${title}" />
  <meta name="twitter:description" content="${description}" />
  <meta http-equiv="refresh" content="0; url=${pageUrl}" />
</head>
<body>
  <p>Redirecting to the live status page for ${title}...</p>
  <p><a href="${pageUrl}">Click here if you are not redirected.</a></p>
</body>
</html>`);
    } catch (error) {
        next(error);
    }
};

const getSitemap = async (req, res, next) => {
    try {
        const monitors = await Monitor.find({ isPublic: true }).select("publicId updatedAt");
        const base = process.env.CLIENT_URL || "http://localhost:5173";

        const urls = monitors
            .map(
                (m) => `  <url>
    <loc>${base}/status/${m.publicId}</loc>
    <lastmod>${m.updatedAt.toISOString().slice(0, 10)}</lastmod>
    <changefreq>hourly</changefreq>
  </url>`
            )
            .join("\n");

        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;

        res.set("Content-Type", "application/xml");
        res.send(xml);
    } catch (error) {
        next(error);
    }
};

module.exports = { getPublicStatus, getPublicStatusPage, getSitemap };