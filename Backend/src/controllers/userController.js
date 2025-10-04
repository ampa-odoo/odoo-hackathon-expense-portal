const prisma = require('../config/database');
const { generatePasswordResetToken, generatePasswordResetUrl } = require('../services/tokenService');
const { sendSetPasswordEmail, sendRoleChangeEmail, sendManagerAssignmentEmail } = require('../services/emailService');

/**
 * POST /users
 * Admin creates a new user (sends email with set-password link)
 */
const createUser = async (req, res) => {
  try {
    const { name, email, role } = req.body;
    const adminUser = req.user;

    // Validation
    if (!name || !email) {
      return res.status(400).json({ 
        error: 'Name and email are required' 
      });
    }

    // Validate role if provided
    const validRoles = ['ADMIN', 'MANAGER', 'EMPLOYEE'];
    const userRole = role || 'EMPLOYEE';
    
    if (!validRoles.includes(userRole)) {
      return res.status(400).json({ 
        error: 'Invalid role. Must be ADMIN, MANAGER, or EMPLOYEE' 
      });
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      // User exists - update role if different
      if (existingUser.companyId !== adminUser.companyId) {
        return res.status(403).json({ 
          error: 'User belongs to another company' 
        });
      }

      if (existingUser.role !== userRole) {
        const updatedUser = await prisma.user.update({
          where: { id: existingUser.id },
          data: { role: userRole },
          include: { company: true },
        });

        // Send role change notification
        sendRoleChangeEmail(updatedUser.email, updatedUser.name, updatedUser.role).catch(err => {
          console.error('Failed to send role change email:', err);
        });

        return res.status(200).json({
          message: 'User already exists. Role updated.',
          user: {
            id: updatedUser.id,
            name: updatedUser.name,
            email: updatedUser.email,
            role: updatedUser.role,
            companyId: updatedUser.companyId,
            isActive: updatedUser.isActive,
          },
        });
      }

      return res.status(200).json({
        message: 'User already exists',
        user: {
          id: existingUser.id,
          name: existingUser.name,
          email: existingUser.email,
          role: existingUser.role,
          companyId: existingUser.companyId,
          isActive: existingUser.isActive,
        },
      });
    }

    // Create new user with null password and reset token
    const passwordResetToken = generatePasswordResetToken();
    
    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash: null,
        passwordResetToken,
        role: userRole,
        companyId: adminUser.companyId,
      },
      include: { company: true },
    });

    // Generate set password URL
    const resetUrl = generatePasswordResetUrl(passwordResetToken);

    // Send set password email
    await sendSetPasswordEmail(email, name, resetUrl);

    res.status(201).json({
      message: 'User created successfully. Set password email sent.',
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        companyId: newUser.companyId,
        isActive: newUser.isActive,
        createdAt: newUser.createdAt,
      },
    });

  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ 
      error: 'Failed to create user. Please try again.' 
    });
  }
};

/**
 * PUT /users/:id/role
 * Admin changes a user's role
 */
const changeUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    const adminUser = req.user;

    // Validation
    const validRoles = ['ADMIN', 'MANAGER', 'EMPLOYEE'];
    if (!role || !validRoles.includes(role)) {
      return res.status(400).json({ 
        error: 'Invalid role. Must be ADMIN, MANAGER, or EMPLOYEE' 
      });
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { id },
      include: { company: true },
    });

    if (!user) {
      return res.status(404).json({ 
        error: 'User not found' 
      });
    }

    // Check same company
    if (user.companyId !== adminUser.companyId) {
      return res.status(403).json({ 
        error: 'Cannot modify users from other companies' 
      });
    }

    // Prevent admin from demoting themselves
    if (user.id === adminUser.id && role !== 'ADMIN') {
      return res.status(403).json({ 
        error: 'You cannot change your own admin role' 
      });
    }

    // Update role
    const updatedUser = await prisma.user.update({
      where: { id },
      data: { role },
      include: { company: true },
    });

    // Send notification email
    sendRoleChangeEmail(updatedUser.email, updatedUser.name, updatedUser.role).catch(err => {
      console.error('Failed to send role change email:', err);
    });

    res.status(200).json({
      message: 'User role updated successfully',
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        companyId: updatedUser.companyId,
        isActive: updatedUser.isActive,
      },
    });

  } catch (error) {
    console.error('Change user role error:', error);
    res.status(500).json({ 
      error: 'Failed to change user role. Please try again.' 
    });
  }
};

/**
 * POST /users/:id/manager
 * Admin assigns a manager to an employee
 */
const assignManager = async (req, res) => {
  try {
    const { id: employeeId } = req.params;
    const { managerId } = req.body;
    const adminUser = req.user;

    // Validation
    if (!managerId) {
      return res.status(400).json({ 
        error: 'Manager ID is required' 
      });
    }

    // Find employee
    const employee = await prisma.user.findUnique({
      where: { id: employeeId },
    });

    if (!employee) {
      return res.status(404).json({ 
        error: 'Employee not found' 
      });
    }

    // Find manager
    const manager = await prisma.user.findUnique({
      where: { id: managerId },
    });

    if (!manager) {
      return res.status(404).json({ 
        error: 'Manager not found' 
      });
    }

    // Check same company
    if (employee.companyId !== adminUser.companyId || manager.companyId !== adminUser.companyId) {
      return res.status(403).json({ 
        error: 'All users must belong to the same company' 
      });
    }

    // Validate manager role
    if (manager.role === 'EMPLOYEE') {
      return res.status(400).json({ 
        error: 'Manager must have MANAGER or ADMIN role' 
      });
    }

    // Prevent self-assignment
    if (employeeId === managerId) {
      return res.status(400).json({ 
        error: 'Cannot assign user as their own manager' 
      });
    }

    // Check if relationship already exists
    const existingRelationship = await prisma.managerRelationship.findUnique({
      where: {
        employeeId_managerId: {
          employeeId,
          managerId,
        },
      },
    });

    if (existingRelationship) {
      return res.status(200).json({
        message: 'Manager relationship already exists',
        relationship: {
          id: existingRelationship.id,
          employeeId: existingRelationship.employeeId,
          managerId: existingRelationship.managerId,
          companyId: existingRelationship.companyId,
        },
      });
    }

    // Create manager relationship
    const relationship = await prisma.managerRelationship.create({
      data: {
        employeeId,
        managerId,
        companyId: adminUser.companyId,
      },
      include: {
        employee: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
        manager: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });

    // Send notification email
    sendManagerAssignmentEmail(employee.email, employee.name, manager.name).catch(err => {
      console.error('Failed to send manager assignment email:', err);
    });

    res.status(201).json({
      message: 'Manager assigned successfully',
      relationship: {
        id: relationship.id,
        employee: relationship.employee,
        manager: relationship.manager,
        companyId: relationship.companyId,
      },
    });

  } catch (error) {
    console.error('Assign manager error:', error);
    res.status(500).json({ 
      error: 'Failed to assign manager. Please try again.' 
    });
  }
};

/**
 * GET /users
 * Admin gets all users in their company
 */
const getAllUsers = async (req, res) => {
  try {
    const adminUser = req.user;

    const users = await prisma.user.findMany({
      where: { companyId: adminUser.companyId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        managers: {
          include: {
            manager: {
              select: {
                id: true,
                name: true,
                email: true,
                role: true,
              },
            },
          },
        },
        managedEmployees: {
          include: {
            employee: {
              select: {
                id: true,
                name: true,
                email: true,
                role: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.status(200).json({ users });

  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch users. Please try again.' 
    });
  }
};

/**
 * DELETE /users/:id/manager/:managerId
 * Admin removes a manager relationship
 */
const removeManager = async (req, res) => {
  try {
    const { id: employeeId, managerId } = req.params;
    const adminUser = req.user;

    // Find the relationship
    const relationship = await prisma.managerRelationship.findUnique({
      where: {
        employeeId_managerId: {
          employeeId,
          managerId,
        },
      },
      include: {
        employee: true,
        manager: true,
      },
    });

    if (!relationship) {
      return res.status(404).json({ 
        error: 'Manager relationship not found' 
      });
    }

    // Check same company
    if (relationship.companyId !== adminUser.companyId) {
      return res.status(403).json({ 
        error: 'Cannot modify relationships from other companies' 
      });
    }

    // Delete relationship
    await prisma.managerRelationship.delete({
      where: { id: relationship.id },
    });

    res.status(200).json({
      message: 'Manager relationship removed successfully',
    });

  } catch (error) {
    console.error('Remove manager error:', error);
    res.status(500).json({ 
      error: 'Failed to remove manager. Please try again.' 
    });
  }
};

module.exports = {
  createUser,
  changeUserRole,
  assignManager,
  getAllUsers,
  removeManager,
};
