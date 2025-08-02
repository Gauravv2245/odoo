const nodemailer = require('nodemailer');

// Email configuration
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'your-email@gmail.com',
    pass: process.env.EMAIL_PASS || 'your-app-password'
  }
});

// Email notification function
const sendEmailNotification = async (to, subject, content) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER || 'your-email@gmail.com',
      to: to,
      subject: subject,
      html: content
    };
    
    await transporter.sendMail(mailOptions);
    console.log('Email sent successfully');
  } catch (error) {
    console.error('Email sending failed:', error);
  }
};

// Email templates
const emailTemplates = {
  newTicket: (ticket, user) => `
    <h2>New Support Ticket</h2>
    <p><strong>Subject:</strong> ${ticket.subject}</p>
    <p><strong>Created by:</strong> ${user.name}</p>
    <p><strong>Priority:</strong> ${ticket.priority || 'medium'}</p>
    <p><strong>Description:</strong> ${ticket.description}</p>
    <p>Please review and assign this ticket.</p>
  `,
  
  statusUpdate: (ticket, updatedBy) => `
    <h2>Ticket Status Update</h2>
    <p><strong>Ticket:</strong> ${ticket.subject}</p>
    <p><strong>New Status:</strong> ${ticket.status}</p>
    <p><strong>Updated by:</strong> ${updatedBy.name}</p>
    <p>Please check your dashboard for more details.</p>
  `
};

module.exports = {
  sendEmailNotification,
  emailTemplates
}; 