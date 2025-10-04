const prisma = require('../config/database');

/**
 * POST /approval-rules
 * Admin creates a new approval rule
 */
const createApprovalRule = async (req, res) => {
  try {
    const {
      description,
      isManagerApprover,
      minApprovalPercentage,
      isSequential,
      approvers,
    } = req.body;
    const adminUser = req.user;

    // Validation
    if (!description) {
      return res.status(400).json({
        error: 'Description is required',
      });
    }

    if (!approvers || !Array.isArray(approvers) || approvers.length === 0) {
      return res.status(400).json({
        error: 'At least one approver is required',
      });
    }

    // Validate minApprovalPercentage
    const percentage = minApprovalPercentage || 100;
    if (percentage < 1 || percentage > 100) {
      return res.status(400).json({
        error: 'Minimum approval percentage must be between 1 and 100',
      });
    }

    // Validate all approver users exist and belong to the company
    const approverIds = approvers.map(a => a.userId);
    const users = await prisma.user.findMany({
      where: {
        id: { in: approverIds },
        companyId: adminUser.companyId,
      },
    });

    if (users.length !== approverIds.length) {
      return res.status(400).json({
        error: 'All approvers must be valid users in your company',
      });
    }

    // Validate sequence order if sequential
    if (isSequential) {
      const hasValidSequence = approvers.every(
        a => typeof a.sequenceOrder === 'number' && a.sequenceOrder >= 0
      );
      if (!hasValidSequence) {
        return res.status(400).json({
          error: 'Sequential approval requires valid sequence order for all approvers',
        });
      }
    }

    // Check for duplicate approvers
    const uniqueApprovers = new Set(approverIds);
    if (uniqueApprovers.size !== approverIds.length) {
      return res.status(400).json({
        error: 'Duplicate approvers are not allowed',
      });
    }

    // Create approval rule with approvers in a transaction
    const result = await prisma.$transaction(async (tx) => {
      const approvalRule = await tx.approvalRule.create({
        data: {
          companyId: adminUser.companyId,
          description,
          isManagerApprover: isManagerApprover || false,
          minApprovalPercentage: percentage,
          isSequential: isSequential || false,
        },
      });

      const approvalUsers = await tx.approvalUser.createMany({
        data: approvers.map(approver => ({
          approvalRuleId: approvalRule.id,
          userId: approver.userId,
          isRequired: approver.isRequired || false,
          canAutoApprove: approver.canAutoApprove || false,
          sequenceOrder: approver.sequenceOrder || 0,
        })),
      });

      return { approvalRule, approvalUsers };
    });

    // Fetch the created rule with approvers
    const createdRule = await prisma.approvalRule.findUnique({
      where: { id: result.approvalRule.id },
      include: {
        approvers: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                role: true,
              },
            },
          },
          orderBy: { sequenceOrder: 'asc' },
        },
      },
    });

    res.status(201).json({
      message: 'Approval rule created successfully',
      approvalRule: createdRule,
    });
  } catch (error) {
    console.error('Create approval rule error:', error);
    res.status(500).json({
      error: 'Failed to create approval rule. Please try again.',
    });
  }
};

/**
 * GET /approval-rules
 * Get all approval rules for the admin's company
 */
const getApprovalRules = async (req, res) => {
  try {
    const adminUser = req.user;

    const approvalRules = await prisma.approvalRule.findMany({
      where: { companyId: adminUser.companyId },
      include: {
        approvers: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                role: true,
              },
            },
          },
          orderBy: { sequenceOrder: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.status(200).json({ approvalRules });
  } catch (error) {
    console.error('Get approval rules error:', error);
    res.status(500).json({
      error: 'Failed to fetch approval rules. Please try again.',
    });
  }
};

/**
 * GET /approval-rules/:id
 * Get a specific approval rule by ID
 */
const getApprovalRuleById = async (req, res) => {
  try {
    const { id } = req.params;
    const adminUser = req.user;

    const approvalRule = await prisma.approvalRule.findUnique({
      where: { id },
      include: {
        approvers: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                role: true,
              },
            },
          },
          orderBy: { sequenceOrder: 'asc' },
        },
      },
    });

    if (!approvalRule) {
      return res.status(404).json({
        error: 'Approval rule not found',
      });
    }

    // Check company ownership
    if (approvalRule.companyId !== adminUser.companyId) {
      return res.status(403).json({
        error: 'Cannot access approval rules from other companies',
      });
    }

    res.status(200).json({ approvalRule });
  } catch (error) {
    console.error('Get approval rule error:', error);
    res.status(500).json({
      error: 'Failed to fetch approval rule. Please try again.',
    });
  }
};

/**
 * PUT /approval-rules/:id
 * Update an approval rule
 */
const updateApprovalRule = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      description,
      isManagerApprover,
      minApprovalPercentage,
      isSequential,
      approvers,
    } = req.body;
    const adminUser = req.user;

    // Find existing rule
    const existingRule = await prisma.approvalRule.findUnique({
      where: { id },
      include: { approvers: true },
    });

    if (!existingRule) {
      return res.status(404).json({
        error: 'Approval rule not found',
      });
    }

    // Check company ownership
    if (existingRule.companyId !== adminUser.companyId) {
      return res.status(403).json({
        error: 'Cannot modify approval rules from other companies',
      });
    }

    // Validate minApprovalPercentage if provided
    if (minApprovalPercentage !== undefined) {
      if (minApprovalPercentage < 1 || minApprovalPercentage > 100) {
        return res.status(400).json({
          error: 'Minimum approval percentage must be between 1 and 100',
        });
      }
    }

    // If approvers are provided, validate them
    if (approvers && Array.isArray(approvers)) {
      if (approvers.length === 0) {
        return res.status(400).json({
          error: 'At least one approver is required',
        });
      }

      const approverIds = approvers.map(a => a.userId);
      const users = await prisma.user.findMany({
        where: {
          id: { in: approverIds },
          companyId: adminUser.companyId,
        },
      });

      if (users.length !== approverIds.length) {
        return res.status(400).json({
          error: 'All approvers must be valid users in your company',
        });
      }

      // Check for duplicates
      const uniqueApprovers = new Set(approverIds);
      if (uniqueApprovers.size !== approverIds.length) {
        return res.status(400).json({
          error: 'Duplicate approvers are not allowed',
        });
      }

      // Validate sequence if sequential
      const sequential = isSequential !== undefined ? isSequential : existingRule.isSequential;
      if (sequential) {
        const hasValidSequence = approvers.every(
          a => typeof a.sequenceOrder === 'number' && a.sequenceOrder >= 0
        );
        if (!hasValidSequence) {
          return res.status(400).json({
            error: 'Sequential approval requires valid sequence order for all approvers',
          });
        }
      }
    }

    // Update in transaction
    const result = await prisma.$transaction(async (tx) => {
      // Update approval rule
      const updatedRule = await tx.approvalRule.update({
        where: { id },
        data: {
          description: description || existingRule.description,
          isManagerApprover: isManagerApprover !== undefined ? isManagerApprover : existingRule.isManagerApprover,
          minApprovalPercentage: minApprovalPercentage || existingRule.minApprovalPercentage,
          isSequential: isSequential !== undefined ? isSequential : existingRule.isSequential,
        },
      });

      // If approvers are provided, replace them
      if (approvers && Array.isArray(approvers)) {
        // Delete existing approvers
        await tx.approvalUser.deleteMany({
          where: { approvalRuleId: id },
        });

        // Create new approvers
        await tx.approvalUser.createMany({
          data: approvers.map(approver => ({
            approvalRuleId: id,
            userId: approver.userId,
            isRequired: approver.isRequired || false,
            canAutoApprove: approver.canAutoApprove || false,
            sequenceOrder: approver.sequenceOrder || 0,
          })),
        });
      }

      return updatedRule;
    });

    // Fetch updated rule with approvers
    const updatedRule = await prisma.approvalRule.findUnique({
      where: { id },
      include: {
        approvers: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                role: true,
              },
            },
          },
          orderBy: { sequenceOrder: 'asc' },
        },
      },
    });

    res.status(200).json({
      message: 'Approval rule updated successfully',
      approvalRule: updatedRule,
    });
  } catch (error) {
    console.error('Update approval rule error:', error);
    res.status(500).json({
      error: 'Failed to update approval rule. Please try again.',
    });
  }
};

/**
 * DELETE /approval-rules/:id
 * Delete an approval rule
 */
const deleteApprovalRule = async (req, res) => {
  try {
    const { id } = req.params;
    const adminUser = req.user;

    // Find existing rule
    const existingRule = await prisma.approvalRule.findUnique({
      where: { id },
    });

    if (!existingRule) {
      return res.status(404).json({
        error: 'Approval rule not found',
      });
    }

    // Check company ownership
    if (existingRule.companyId !== adminUser.companyId) {
      return res.status(403).json({
        error: 'Cannot delete approval rules from other companies',
      });
    }

    // Delete rule (approvers will be cascade deleted)
    await prisma.approvalRule.delete({
      where: { id },
    });

    res.status(200).json({
      message: 'Approval rule deleted successfully',
    });
  } catch (error) {
    console.error('Delete approval rule error:', error);
    res.status(500).json({
      error: 'Failed to delete approval rule. Please try again.',
    });
  }
};

module.exports = {
  createApprovalRule,
  getApprovalRules,
  getApprovalRuleById,
  updateApprovalRule,
  deleteApprovalRule,
};
