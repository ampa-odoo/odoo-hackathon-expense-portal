const crypto = require('crypto');

/**
 * Generate a secure random token for password reset
 */
const generatePasswordResetToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

/**
 * Generate password reset URL
 */
const generatePasswordResetUrl = (token) => {
  const baseUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
  return `${baseUrl}/set-password?token=${token}`;
};

module.exports = {
  generatePasswordResetToken,
  generatePasswordResetUrl,
};
