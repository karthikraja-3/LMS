import nodemailer from "nodemailer";

let cachedTransporter = null;

const buildTransport = () => {
  if (cachedTransporter) return cachedTransporter;

  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    return null;
  }

  cachedTransporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
  return cachedTransporter;
};

export const isEmailConfigured = () =>
  Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

export const sendEmail = async ({ to, subject, text }) => {
  const transporter = buildTransport();
  if (!transporter) {
    console.log(`Email skipped: SMTP config missing. to=${to}, subject=${subject}`);
    return { sent: false, reason: "smtp_not_configured" };
  }

  const from = process.env.SMTP_FROM || process.env.SMTP_USER;
  try {
    await transporter.sendMail({ from, to, subject, text });
    return { sent: true };
  } catch (error) {
    console.error(`Email failed: to=${to}, subject=${subject}`, error.message);
    return { sent: false, reason: error.message || "smtp_send_failed" };
  }
};
