const prisma = require('../config/database');
const { hashPassword, comparePassword, generateRandomPassword } = require('../services/passwordService');
const { generateToken } = require('../services/jwtService');
const { getCountryCurrency } = require('../services/countryService');
const { sendForgotPasswordEmail, sendWelcomeEmail } = require('../services/emailService');

/**
 * POST /auth/signup
 * Register new user with company creation
 */
const signup = async (req, res) => {
  try {
    const { name, email, password, confirmPassword, country, companyName } = req.body;

    // Validation
    if (!name || !email || !password || !confirmPassword || !country || !companyName) {
      return res.status(400).json({ 
        error: 'All fields are required: name, email, password, confirmPassword, country, companyName' 
      });
    }

    // Check password match
    if (password !== confirmPassword) {
      return res.status(400).json({ 
        error: 'Passwords do not match' 
      });
    }

    // Check password strength
    if (password.length < 6) {
      return res.status(400).json({ 
        error: 'Password must be at least 6 characters long' 
      });
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(400).json({ 
        error: 'User with this email already exists' 
      });
    }

    // Get currency for the country
    const currency = await getCountryCurrency(country);

    // Hash password
    const passwordHash = await hashPassword(password);

    // Create company and user in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create company
      const company = await tx.company.create({
        data: {
          name: companyName,
          country,
          currency,
        },
      });

      // Create user as ADMIN
      const user = await tx.user.create({
        data: {
          name,
          email,
          passwordHash,
          role: 'ADMIN',
          companyId: company.id,
        },
      });

      return { company, user };
    });

    // Generate JWT token
    const token = generateToken({
      userId: result.user.id,
      email: result.user.email,
      role: result.user.role,
      companyId: result.user.companyId,
    });

    // Send welcome email (non-blocking)
    sendWelcomeEmail(email, name).catch(err => {
      console.error('Failed to send welcome email:', err);
    });

    // Return success response
    res.status(201).json({
      message: 'Account created successfully',
      token,
      user: {
        id: result.user.id,
        name: result.user.name,
        email: result.user.email,
        role: result.user.role,
        companyId: result.user.companyId,
      },
      company: {
        id: result.company.id,
        name: result.company.name,
        country: result.company.country,
        currency: result.company.currency,
      },
    });

  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ 
      error: 'Failed to create account. Please try again.' 
    });
  }
};

/**
 * POST /auth/login
 * Authenticate user and return JWT token
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({ 
        error: 'Email and password are required' 
      });
    }

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
      include: { company: true },
    });

    if (!user) {
      return res.status(401).json({ 
        error: 'Invalid email or password' 
      });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(403).json({ 
        error: 'Account is deactivated. Please contact support.' 
      });
    }

    // Verify password
    const isPasswordValid = await comparePassword(password, user.passwordHash);

    if (!isPasswordValid) {
      return res.status(401).json({ 
        error: 'Invalid email or password' 
      });
    }

    // Generate JWT token
    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      companyId: user.companyId,
    });

    // Return success response
    res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        companyId: user.companyId,
      },
      company: {
        id: user.company.id,
        name: user.company.name,
        country: user.company.country,
        currency: user.company.currency,
      },
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      error: 'Failed to login. Please try again.' 
    });
  }
};

/**
 * POST /auth/forgot-password
 * Generate new password and send via email
 */
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    // Validation
    if (!email) {
      return res.status(400).json({ 
        error: 'Email is required' 
      });
    }

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      // Don't reveal if user exists or not for security
      return res.status(200).json({ 
        message: 'If the email exists, a password reset link has been sent.' 
      });
    }

    // Generate random password
    const newPassword = generateRandomPassword();

    // Hash new password
    const passwordHash = await hashPassword(newPassword);

    // Update user password
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });

    // Send email with new password
    await sendForgotPasswordEmail(email, newPassword);

    res.status(200).json({ 
      message: 'Password reset successful. Check your email for the new password.' 
    });

  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ 
      error: 'Failed to reset password. Please try again.' 
    });
  }
};

/**
 * GET /auth/me
 * Get current user details (protected route)
 */
const getCurrentUser = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: { company: true },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        companyId: true,
        isActive: true,
        createdAt: true,
        company: {
          select: {
            id: true,
            name: true,
            country: true,
            currency: true,
          },
        },
      },
    });

    res.status(200).json({ user });
  } catch (error) {
    console.error('Get current user error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch user details.' 
    });
  }
};

/**
 * POST /auth/set-password
 * Set password using token (for new users created by admin)
 */
const setPassword = async (req, res) => {
  try {
    const { token, password, confirmPassword } = req.body;

    // Validation
    if (!token || !password || !confirmPassword) {
      return res.status(400).json({ 
        error: 'Token, password, and confirmPassword are required' 
      });
    }

    // Check password match
    if (password !== confirmPassword) {
      return res.status(400).json({ 
        error: 'Passwords do not match' 
      });
    }

    // Check password strength
    if (password.length < 6) {
      return res.status(400).json({ 
        error: 'Password must be at least 6 characters long' 
      });
    }

    // Find user by reset token
    const user = await prisma.user.findUnique({
      where: { passwordResetToken: token },
      include: { company: true },
    });

    if (!user) {
      return res.status(400).json({ 
        error: 'Invalid or expired token' 
      });
    }

    // Hash new password
    const passwordHash = await hashPassword(password);

    // Update user password and clear reset token
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        passwordResetToken: null,
      },
    });

    // Generate JWT token
    const jwtToken = generateToken({
      userId: updatedUser.id,
      email: updatedUser.email,
      role: updatedUser.role,
      companyId: updatedUser.companyId,
    });

    res.status(200).json({
      message: 'Password set successfully. You can now login.',
      token: jwtToken,
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        companyId: updatedUser.companyId,
      },
    });

  } catch (error) {
    console.error('Set password error:', error);
    res.status(500).json({ 
      error: 'Failed to set password. Please try again.' 
    });
  }
};

module.exports = {
  signup,
  login,
  forgotPassword,
  getCurrentUser,
  setPassword,
};
