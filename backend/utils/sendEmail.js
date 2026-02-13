const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  // Create transporter
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    auth: {
      user: process.env.SMTP_EMAIL,
      pass: process.env.SMTP_PASSWORD
    }
  });

  // Define email options
  const mailOptions = {
    from: `${process.env.FROM_NAME} <${process.env.FROM_EMAIL}>`,
    to: options.email,
    subject: options.subject,
    text: options.message,
    html: options.html
  };

  // Send email
  await transporter.sendMail(mailOptions);
};

// Email templates
const emailTemplates = {
  applicationSubmitted: (studentName, companyName, position) => ({
    subject: `Application Submitted Successfully - ${position}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Application Submitted Successfully!</h2>
        <p>Dear ${studentName},</p>
        <p>Your application for the position of <strong>${position}</strong> at <strong>${companyName}</strong> has been submitted successfully.</p>
        <p>We will notify you about any updates regarding your application.</p>
        <br/>
        <p>Best regards,<br/>ICIMS Team</p>
      </div>
    `
  }),

  applicationStatusUpdate: (studentName, companyName, position, status) => ({
    subject: `Application Status Update - ${position}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Application Status Updated</h2>
        <p>Dear ${studentName},</p>
        <p>Your application for <strong>${position}</strong> at <strong>${companyName}</strong> has been updated to: <strong>${status}</strong></p>
        <p>Login to your ICIMS account to view more details.</p>
        <br/>
        <p>Best regards,<br/>ICIMS Team</p>
      </div>
    `
  }),

  interviewScheduled: (studentName, companyName, position, interviewDate, mode) => ({
    subject: `Interview Scheduled - ${position}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Interview Scheduled</h2>
        <p>Dear ${studentName},</p>
        <p>You have been shortlisted for an interview for the position of <strong>${position}</strong> at <strong>${companyName}</strong>.</p>
        <p><strong>Interview Details:</strong></p>
        <ul>
          <li>Date: ${new Date(interviewDate).toLocaleDateString()}</li>
          <li>Mode: ${mode}</li>
        </ul>
        <p>Please login to your ICIMS account for complete interview details.</p>
        <br/>
        <p>Best regards,<br/>ICIMS Team</p>
      </div>
    `
  }),

  companyVerified: (companyName) => ({
    subject: 'Company Verification Complete',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Company Verification Complete</h2>
        <p>Dear ${companyName},</p>
        <p>Your company has been successfully verified by our admin team.</p>
        <p>You can now start posting job/internship opportunities on our platform.</p>
        <br/>
        <p>Best regards,<br/>ICIMS Team</p>
      </div>
    `
  })
};

module.exports = { sendEmail, emailTemplates };