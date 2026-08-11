const axios = require("axios");
const Alert = require("../models/Alert");
const { sendEmail } = require("./mailer");

const buildMessage = (monitor, event, incident) => {
  if (event === "DOWN") {
    return `🔴 **${monitor.name}** is DOWN\nURL: ${monitor.url}\nDetected: ${new Date().toLocaleString()}`;
  }
  const durationMin = incident?.duration ? Math.round(incident.duration / 60) : null;
  return `🟢 **${monitor.name}** has RECOVERED\nURL: ${monitor.url}${durationMin !== null ? `\nDowntime: ${durationMin} min` : ""
    }`;
};

const buildEmailHtml = (monitor, event, incident) => {
  const isDown = event === "DOWN";
  const color = isDown ? "#F87171" : "#4ADE80";
  const title = isDown ? `${monitor.name} is DOWN` : `${monitor.name} has RECOVERED`;
  const durationMin = incident?.duration ? Math.round(incident.duration / 60) : null;

  return `
    <div style="font-family: Arial, sans-serif; background:#0C0A09; padding:24px;">
      <div style="max-width:480px; margin:0 auto; background:#171412; border:1px solid #2B2521; border-radius:12px; padding:24px;">
        <h2 style="color:${color}; margin:0 0 8px;">${title}</h2>
        <p style="color:#A39A8F; font-size:14px; margin:4px 0;">URL: <a href="${monitor.url}" style="color:${color};">${monitor.url}</a></p>
        <p style="color:#A39A8F; font-size:14px; margin:4px 0;">Detected: ${new Date().toLocaleString()}</p>
        ${durationMin !== null ? `<p style="color:#A39A8F; font-size:14px; margin:4px 0;">Downtime: ${durationMin} min</p>` : ""}
        <p style="color:#5C544C; font-size:12px; margin-top:20px;">— Wakeful Monitoring</p>
      </div>
    </div>
  `;
};

const sendAlert = async (monitor, event, incident = null) => {
  try {
    const alerts = await Alert.find({ monitor: monitor._id });
    if (alerts.length === 0) return;

    const message = buildMessage(monitor, event, incident);

    await Promise.all(
      alerts.map(async (alert) => {
        try {
          if (alert.type === "DISCORD" && alert.webhookUrl) {
            await axios.post(alert.webhookUrl, { content: message });
          } else if (alert.type === "SLACK" && alert.webhookUrl) {
            await axios.post(alert.webhookUrl, { text: message });
          } else if (alert.type === "EMAIL" && alert.email) {
            await sendEmail({
              to: alert.email,
              subject: event === "DOWN" ? `🔴 ${monitor.name} is DOWN` : `🟢 ${monitor.name} has RECOVERED`,
              text: message,
              html: buildEmailHtml(monitor, event, incident),
            });
          }
        } catch (err) {
          console.error(`Failed to send ${alert.type} alert for monitor ${monitor._id}:`, err.message);
        }
      })
    );
  } catch (err) {
    console.error("sendAlert error:", err.message);
  }
};

module.exports = { sendAlert };
