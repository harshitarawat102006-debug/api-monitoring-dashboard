const nodemailer = require("nodemailer");

let transporter = null;

const getTransporter = () => {
    if (transporter) return transporter;

    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.warn("[mailer] EMAIL_USER / EMAIL_PASS not set in .env — email alerts will be skipped.");
        return null;
    }

    transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    });

    return transporter;
};

const sendEmail = async ({ to, subject, text, html }) => {
    const t = getTransporter();
    if (!t) return;

    const info = await t.sendMail({
        from: `"Wakeful Alerts" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        text,
        html,
    });
    console.log(`[EMAIL SENT] to=${to} messageId=${info.messageId}`);
};
module.exports = { sendEmail };