const Notification = require('../models/Notification');
const nodemailer = require('nodemailer');

const sendEmailNotification = async (toEmail, subject, htmlContent) => {
  try {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.log(`📧 [Email Simulated] To: ${toEmail} | Subject: ${subject}`);
      return;
    }
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
    await transporter.sendMail({
      from: `"BugTracker QA" <${process.env.EMAIL_USER}>`,
      to: toEmail,
      subject,
      html: htmlContent
    });
  } catch (err) {
    console.error('Email send error:', err.message);
  }
};

const createNotification = async ({ recipientId, recipientEmail, senderId, type, message, bugId, testCaseId }) => {
  try {
    if (!recipientId || recipientId.toString() === senderId?.toString()) return;

    await Notification.create({
      recipient: recipientId,
      sender: senderId,
      type,
      message,
      bug: bugId || undefined,
      testCase: testCaseId || undefined
    });

    if (recipientEmail) {
      await sendEmailNotification(
        recipientEmail,
        `BugTracker Alert: ${type.replace('_', ' ')}`,
        `<div style="font-family:sans-serif;padding:20px;border:1px solid #e2e8f0;border-radius:12px;">
          <h3 style="color:#4f46e5;">BugTracker Notification</h3>
          <p style="font-size:15px;color:#334155;">${message}</p>
          <hr style="border:none;border-top:1px solid #e2e8f0;margin:16px 0;" />
          <small style="color:#64748b;">Log in to your BugTracker workspace to view full details.</small>
        </div>`
      );
    }
  } catch (err) {
    console.error('Notification creation failed:', err.message);
  }
};

module.exports = { createNotification };