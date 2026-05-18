const nodemailer = require('nodemailer');

let transporter;

const getTransporter = () => {
  if (!transporter) {
    transporter = nodemailer.createTransporter({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.EMAIL_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }
  return transporter;
};

/**
 * Send email
 * @param {Object} options - { to, subject, html, text }
 */
const sendEmail = async (options) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn('⚠️  Email credentials not configured. Skipping email send.');
    return;
  }

  const mailOptions = {
    from: process.env.EMAIL_FROM || `Smart Healthcare <${process.env.EMAIL_USER}>`,
    to: options.to,
    subject: options.subject,
    html: options.html || `<p>${options.text || ''}</p>`,
    text: options.text,
  };

  try {
    const info = await getTransporter().sendMail(mailOptions);
    console.log(`✉️  Email sent to ${options.to}: ${info.messageId}`);
    return info;
  } catch (err) {
    console.error(`❌ Email send failed: ${err.message}`);
    throw err;
  }
};

/**
 * Email templates
 */
const emailTemplates = {
  appointmentReminder: (patientName, doctorName, date, time) => `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
      <div style="background:#1a73e8;color:white;padding:20px;border-radius:8px 8px 0 0">
        <h2>⏰ Appointment Reminder</h2>
      </div>
      <div style="padding:20px;background:#f9f9f9">
        <p>Hello <strong>${patientName}</strong>,</p>
        <p>This is a reminder for your upcoming appointment:</p>
        <div style="background:white;padding:16px;border-radius:8px;border-left:4px solid #1a73e8">
          <p><strong>Doctor:</strong> ${doctorName}</p>
          <p><strong>Date:</strong> ${date}</p>
          <p><strong>Time:</strong> ${time}</p>
        </div>
        <p>Please arrive 10 minutes early. See you soon!</p>
      </div>
    </div>
  `,
};

module.exports = { sendEmail, emailTemplates };
