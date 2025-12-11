const nodemailer = require("nodemailer");

// Create transporter
let transporter;

if (process.env.EMAIL_SERVICE && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
  transporter = nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
} else {
  // Mock transporter for development
  console.warn("Email configuration not found. Using mock email service.");
  transporter = {
    sendMail: async (mailOptions) => {
      console.log("Mock email sent:", mailOptions);
      return { response: "Mock email sent" };
    },
  };
}

/**
 * Send group invitation email
 * @param {string} inviteeEmail
 * @param {string} groupName
 * @param {string} invitationToken
 * @returns {Promise<void>}
 */
async function sendGroupInvitationEmail(inviteeEmail, groupName, invitationToken) {
  const invitationLink = `${process.env.FRONTEND_URL}/group/invitation/${invitationToken}`;

  const mailOptions = {
    from: process.env.EMAIL_FROM || "noreply@capstone.com",
    to: inviteeEmail,
    subject: `Group Invitation: ${groupName}`,
    html: `
      <h2>You've been invited to a capstone group!</h2>
      <p>You've been invited to join the group: <strong>${groupName}</strong></p>
      <p><a href="${invitationLink}">Click here to accept the invitation</a></p>
      <p>Or copy this link: ${invitationLink}</p>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Invitation email sent to ${inviteeEmail}`);
  } catch (error) {
    console.error("Failed to send invitation email:", error);
    throw { code: "EMAIL_FAILED", message: "Failed to send invitation email." };
  }
}

/**
 * Send worksheet feedback email
 * @param {string} userEmail
 * @param {string} feedback
 * @returns {Promise<void>}
 */
async function sendWorksheetFeedbackEmail(userEmail, feedback) {
  const mailOptions = {
    from: process.env.EMAIL_FROM || "noreply@capstone.com",
    to: userEmail,
    subject: "Worksheet Feedback",
    html: `
      <h2>Your worksheet has been reviewed</h2>
      <p>Feedback:</p>
      <p>${feedback}</p>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Feedback email sent to ${userEmail}`);
  } catch (error) {
    console.error("Failed to send feedback email:", error);
    throw { code: "EMAIL_FAILED", message: "Failed to send feedback email." };
  }
}

module.exports = {
  sendGroupInvitationEmail,
  sendWorksheetFeedbackEmail,
};
