const nodemailer = require('nodemailer');

const escapeHtml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/**
 * Send a 6-digit OTP email via Brevo SMTP for account verification or password reset.
 */
const sendEmail = async ({ to, name, otp, purpose = 'verification' }) => {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS || !process.env.SENDER_EMAIL) {
    throw new Error('Email service is not configured. Please set SMTP_USER, SMTP_PASS, and SENDER_EMAIL in server/.env.');
  }

  const transporter = nodemailer.createTransport({
    host: 'smtp-relay.brevo.com',
    port: 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const isReset = purpose === 'reset';
  const subject = isReset
    ? 'BugTracker - Password Reset OTP'
    : 'BugTracker - Verify Your Email Address';
  const heading = isReset ? 'Reset Your Password' : 'Verify Your Email Address';
  const intro = isReset
    ? 'We received a request to reset your BugTracker account password. Use the verification code below to complete your password reset:'
    : 'Thank you for registering with BugTracker. Enter the verification code below to verify your email address and activate your account:';

  const safeName = escapeHtml(name || 'there');
  const safeOtp = escapeHtml(otp);

  const html = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 520px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
      <div style="background: #111827; padding: 24px 28px; color: #ffffff;">
        <h1 style="margin: 0; font-size: 20px; font-weight: 700; letter-spacing: 0.3px;">
          Bug<span style="color: #818cf8;">Tracker</span>
        </h1>
      </div>
      <div style="padding: 28px;">
        <h2 style="margin: 0 0 12px; font-size: 18px; color: #0f172a;">${heading}</h2>
        <p style="margin: 0 0 14px; font-size: 14px; line-height: 1.6; color: #475569;">
          Hi ${safeName},
        </p>
        <p style="margin: 0 0 22px; font-size: 14px; line-height: 1.6; color: #475569;">
          ${intro}
        </p>
        <div style="background: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 10px; padding: 18px; text-align: center; margin-bottom: 22px;">
          <span style="font-size: 30px; font-weight: 700; letter-spacing: 8px; color: #4f46e5;">${safeOtp}</span>
        </div>
        <p style="margin: 0 0 8px; font-size: 13px; color: #64748b;">
          This code expires in <strong>10 minutes</strong>.
        </p>
        <p style="margin: 0; font-size: 12px; color: #94a3b8;">
          If you did not request this, you can safely ignore this email.
        </p>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: `"BugTracker" <${process.env.SENDER_EMAIL}>`,
    to,
    subject,
    html,
  });
};

module.exports = sendEmail;
