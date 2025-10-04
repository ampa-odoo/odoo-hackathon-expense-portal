const nodemailer = require('nodemailer');

/**
 * Create email transporter
 */
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

/**
 * Send forgot password email
 */
const sendForgotPasswordEmail = async (email, newPassword) => {
  const transporter = createTransporter();
  
  const mailOptions = {
    from: process.env.EMAIL_FROM || 'noreply@expensemanager.com',
    to: email,
    subject: 'Password Reset - Expense Manager',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Password Reset Request</h2>
        <p>Hello,</p>
        <p>You requested a password reset for your Expense Manager account.</p>
        <p>Your new temporary password is:</p>
        <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <code style="font-size: 18px; font-weight: bold; color: #2563eb;">${newPassword}</code>
        </div>
        <p><strong>Important:</strong> Please change this password after logging in for security purposes.</p>
        <p>If you didn't request this password reset, please contact support immediately.</p>
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;">
        <p style="color: #666; font-size: 12px;">This is an automated email. Please do not reply.</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('✅ Password reset email sent to:', email);
    return true;
  } catch (error) {
    console.error('❌ Error sending email:', error.message);
    throw new Error('Failed to send email');
  }
};

/**
 * Send welcome email
 */
const sendWelcomeEmail = async (email, name) => {
  const transporter = createTransporter();
  
  const mailOptions = {
    from: process.env.EMAIL_FROM || 'noreply@expensemanager.com',
    to: email,
    subject: 'Welcome to Expense Manager',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Welcome to Expense Manager! 🎉</h2>
        <p>Hello ${name},</p>
        <p>Your account has been successfully created.</p>
        <p>You can now start managing your expenses efficiently with our platform.</p>
        <p>If you have any questions, feel free to reach out to our support team.</p>
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;">
        <p style="color: #666; font-size: 12px;">This is an automated email. Please do not reply.</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('✅ Welcome email sent to:', email);
  } catch (error) {
    console.error('⚠️  Error sending welcome email:', error.message);
    // Don't throw error for welcome email - it's not critical
  }
};

/**
 * Send set password email for new users created by admin
 */
const sendSetPasswordEmail = async (email, name, resetUrl) => {
  const transporter = createTransporter();
  
  const mailOptions = {
    from: process.env.EMAIL_FROM || 'noreply@expensemanager.com',
    to: email,
    subject: 'Set Your Password - Expense Manager',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Welcome to Expense Manager!</h2>
        <p>Hello ${name},</p>
        <p>An account has been created for you by your administrator.</p>
        <p>Please click the button below to set your password and activate your account:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetUrl}" style="background-color: #2563eb; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">Set Your Password</a>
        </div>
        <p>Or copy and paste this link into your browser:</p>
        <p style="background-color: #f5f5f5; padding: 10px; word-break: break-all;">${resetUrl}</p>
        <p><strong>Note:</strong> This link will expire in 24 hours for security reasons.</p>
        <p>If you didn't expect this email, please contact your administrator.</p>
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;">
        <p style="color: #666; font-size: 12px;">This is an automated email. Please do not reply.</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('✅ Set password email sent to:', email);
    return true;
  } catch (error) {
    console.error('❌ Error sending set password email:', error.message);
    throw new Error('Failed to send email');
  }
};

/**
 * Send notification email when user role is changed
 */
const sendRoleChangeEmail = async (email, name, newRole) => {
  const transporter = createTransporter();
  
  const mailOptions = {
    from: process.env.EMAIL_FROM || 'noreply@expensemanager.com',
    to: email,
    subject: 'Your Role Has Been Updated - Expense Manager',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Role Update Notification</h2>
        <p>Hello ${name},</p>
        <p>Your role in Expense Manager has been updated.</p>
        <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <p style="margin: 0;"><strong>New Role:</strong> <span style="color: #2563eb; font-size: 18px;">${newRole}</span></p>
        </div>
        <p>Your access and permissions have been updated accordingly.</p>
        <p>If you have any questions, please contact your administrator.</p>
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;">
        <p style="color: #666; font-size: 12px;">This is an automated email. Please do not reply.</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('✅ Role change email sent to:', email);
  } catch (error) {
    console.error('⚠️  Error sending role change email:', error.message);
  }
};

/**
 * Send notification email when manager is assigned
 */
const sendManagerAssignmentEmail = async (employeeEmail, employeeName, managerName) => {
  const transporter = createTransporter();
  
  const mailOptions = {
    from: process.env.EMAIL_FROM || 'noreply@expensemanager.com',
    to: employeeEmail,
    subject: 'Manager Assigned - Expense Manager',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Manager Assignment</h2>
        <p>Hello ${employeeName},</p>
        <p>A manager has been assigned to you in Expense Manager.</p>
        <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <p style="margin: 0;"><strong>Your Manager:</strong> <span style="color: #2563eb; font-size: 18px;">${managerName}</span></p>
        </div>
        <p>Your manager will be able to review and approve your expenses.</p>
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;">
        <p style="color: #666; font-size: 12px;">This is an automated email. Please do not reply.</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('✅ Manager assignment email sent to:', employeeEmail);
  } catch (error) {
    console.error('⚠️  Error sending manager assignment email:', error.message);
  }
};

module.exports = {
  sendForgotPasswordEmail,
  sendWelcomeEmail,
  sendSetPasswordEmail,
  sendRoleChangeEmail,
  sendManagerAssignmentEmail,
};
