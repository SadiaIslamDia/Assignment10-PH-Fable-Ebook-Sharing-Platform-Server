const nodemailer = require('nodemailer');

/**
 * Sends a simulated email notification using Nodemailer Ethereal test account
 * (or logs to console if offline/sandboxed).
 */
async function sendEmailNotification({ to, subject, text, html }) {
  try {
    const testAccount = await nodemailer.createTestAccount();
    const transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });

    const info = await transporter.sendMail({
      from: '"Fable Ebook Platform" <noreply@fable.com>',
      to,
      subject,
      text,
      html,
    });

    console.log(`[Email Notification] Sent to ${to}: ${subject}`);
    console.log(`[Ethereal Preview URL]: ${nodemailer.getTestMessageUrl(info)}`);
    return { sent: true, previewUrl: nodemailer.getTestMessageUrl(info) };
  } catch (err) {
    console.log(`[Simulated Email Log] To: ${to} | Subject: ${subject} | Body: ${text}`);
    return { sent: false, simulated: true };
  }
}

module.exports = { sendEmailNotification };
