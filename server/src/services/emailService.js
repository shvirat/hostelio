import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Creates and configures the Nodemailer transport instance on demand
 */
const getTransporter = () => {
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').replace(/\s+/g, '');
  const host = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
  const port = parseInt(process.env.SMTP_PORT || '587', 10);
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;

  // If Gmail credentials / App Password provided, configure real SMTP transport
  if (user && pass) {
    if (host.includes('gmail')) {
      return nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user,
          pass,
        },
      });
    }

    return nodemailer.createTransport({
      host,
      port,
      secure,
      auth: {
        user,
        pass,
      },
    });
  }

  // Fallback simulator for development/testing when SMTP is unconfigured
  return {
    sendMail: async (mailOptions) => {
      console.log('----------------------------------------------------');
      console.log(' [EMAIL SERVICE] SMTP_USER/PASS not configured. Simulated Dispatch:');
      console.log(` To:      ${mailOptions.to}`);
      console.log(` From:    ${mailOptions.from}`);
      console.log(` Subject: ${mailOptions.subject}`);
      console.log('----------------------------------------------------');
      return { messageId: `dev-simulated-${Date.now()}` };
    },
  };
};

/**
 * Send password reset email with single-use secure link
 * @param {Object} options
 * @param {string} options.to Recipient email address
 * @param {string} options.name Recipient user name
 * @param {string} options.resetUrl Single-use password reset URL
 * @param {number} [options.expiresInMinutes=20] Token validity duration
 */
export const sendPasswordResetEmail = async ({ to, name, resetUrl, expiresInMinutes = 20 }) => {
  const transporter = getTransporter();
  const from = process.env.EMAIL_FROM || '"Hostelio Campus Residences" <no-reply@sharmavirat.in>';
  const recipientName = name ? name.split(' ')[0] : 'Campus Resident';

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Password Reset Request</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 20px; color: #1e293b; }
    .container { max-width: 540px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; padding: 32px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05); }
    .header { text-align: center; margin-bottom: 24px; }
    .logo-badge { display: inline-block; background-color: #4f46e5; color: #ffffff; font-weight: 800; font-size: 16px; padding: 8px 16px; border-radius: 12px; margin-bottom: 12px; }
    h1 { font-size: 20px; font-weight: 800; color: #0f172a; margin: 0 0 8px 0; }
    p { font-size: 14px; line-height: 1.6; color: #475569; margin: 0 0 16px 0; }
    .btn-container { text-align: center; margin: 28px 0; }
    .btn { display: inline-block; background-color: #4f46e5; color: #ffffff !important; font-size: 14px; font-weight: 700; text-decoration: none; padding: 12px 28px; border-radius: 10px; box-shadow: 0 2px 4px rgba(79, 70, 229, 0.3); }
    .expiry-box { background-color: #f1f5f9; border-left: 4px solid #4f46e5; padding: 12px 16px; border-radius: 0 8px 8px 0; font-size: 12px; color: #334155; margin-bottom: 20px; }
    .footer { text-align: center; font-size: 11px; color: #94a3b8; border-top: 1px solid #f1f5f9; padding-top: 20px; margin-top: 24px; }
    .url-fallback { word-break: break-all; font-size: 11px; color: #64748b; background: #f8fafc; padding: 8px 12px; border-radius: 8px; border: 1px solid #e2e8f0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="logo-badge">Hostelio</div>
      <h1>Password Reset Request</h1>
    </div>

    <p>Hello <strong>${recipientName}</strong>,</p>

    <p>A password reset was requested for your Hostelio account. If you requested this, use the button below to create a new password:</p>

    <div class="btn-container">
      <a href="${resetUrl}" class="btn" target="_blank">Reset Password</a>
    </div>

    <div class="expiry-box">
      ⏰ <strong>Security Notice:</strong> This single-use password reset link will expire in <strong>${expiresInMinutes} minutes</strong>.
    </div>

    <p style="font-size: 12px; color: #64748b;">
      If you are having trouble with the button, copy and paste this link into your browser:<br>
      <div class="url-fallback">${resetUrl}</div>
    </p>

    <p style="font-size: 12px; color: #64748b; margin-top: 16px;">
      If you did not request a password reset, you can safely ignore this email. Your current password remains completely secure.
    </p>

    <div class="footer">
      <p>© ${new Date().getFullYear()} Hostelio Campus Residences. All rights reserved.</p>
      <p>Automated security notification — Please do not reply directly to this email.</p>
    </div>
  </div>
</body>
</html>
`;

  const text = `Hello ${recipientName},

A password reset was requested for your Hostelio account.

If you requested this, use the link below to create a new password (expires in ${expiresInMinutes} minutes):
${resetUrl}

If you did not request this, you can safely ignore this email. Your current password remains secure.

— Hostelio Campus Residences
`;

  const result = await transporter.sendMail({
    from,
    to,
    subject: 'Password Reset Request — Hostelio Campus Residences',
    text,
    html,
  });

  console.log(` [EMAIL SERVICE] Password reset email successfully dispatched to ${to} (Message ID: ${result.messageId})`);
  return result;
};

export default {
  sendPasswordResetEmail,
};
