const prisma = require('../config/database');

/**
 * Assign approvers to an expense based on approval rules
 */
const assignApprovers = async (expenseId, expense) => {
  try {
    // Get approval rules for the company (for now, use the first rule found)
    // In future, you can match rules based on amount, category, etc.
    const approvalRule = await prisma.approvalRule.findFirst({
      where: { companyId: expense.companyId },
      include: {
        approvers: {
          include: {
            user: true,
          },
          orderBy: { sequenceOrder: 'asc' },
        },
      },
    });

    if (!approvalRule) {
      console.log('No approval rule found for company, auto-approving expense');
      // No approval rule = auto-approve
      await prisma.expense.update({
        where: { id: expenseId },
        data: { status: 'APPROVED' },
      });
      await prisma.expenseHistory.create({
        data: {
          expenseId,
          action: 'auto_approved',
          comments: 'No approval rule configured, expense auto-approved',
          actorId: expense.employeeId,
        },
      });
      return { autoApproved: true };
    }

    const approvers = [];

    // Add approvers from the rule
    for (const approvalUser of approvalRule.approvers) {
      approvers.push({
        expenseId,
        approverId: approvalUser.userId,
        status: 'PENDING',
        sequenceOrder: approvalUser.sequenceOrder,
        isRequired: approvalUser.isRequired,
        canAutoApprove: approvalUser.canAutoApprove,
      });
    }

    // Add manager if isManagerApprover is true
    if (approvalRule.isManagerApprover) {
      const managerRelation = await prisma.managerRelationship.findFirst({
        where: { employeeId: expense.employeeId },
        include: { manager: true },
      });

      if (managerRelation) {
        // Check if manager is not already in approvers list
        const managerAlreadyAdded = approvers.some(
          a => a.approverId === managerRelation.managerId
        );
        if (!managerAlreadyAdded) {
          approvers.push({
            expenseId,
            approverId: managerRelation.managerId,
            status: 'PENDING',
            sequenceOrder: 0, // Managers get first priority in sequence
            isRequired: true, // Manager approval is required
            canAutoApprove: false, // Managers don't auto-approve by default
          });
        }
      }
    }

    if (approvers.length === 0) {
      console.log('No approvers assigned, auto-approving expense');
      await prisma.expense.update({
        where: { id: expenseId },
        data: { status: 'APPROVED' },
      });
      await prisma.expenseHistory.create({
        data: {
          expenseId,
          action: 'auto_approved',
          comments: 'No approvers configured, expense auto-approved',
          actorId: expense.employeeId,
        },
      });
      return { autoApproved: true };
    }

    // Create approval records
    await prisma.expenseApproval.createMany({
      data: approvers,
    });

    // Store rule metadata for checking later
    return {
      autoApproved: false,
      ruleId: approvalRule.id,
      isSequential: approvalRule.isSequential,
      minApprovalPercentage: approvalRule.minApprovalPercentage,
      approversCount: approvers.length,
    };
  } catch (error) {
    console.error('Error assigning approvers:', error);
    throw error;
  }
};

/**
 * Check if expense approval criteria is met
 */
const checkApprovalCriteria = async (expenseId) => {
  try {
    const expense = await prisma.expense.findUnique({
      where: { id: expenseId },
      include: {
        approvals: {
          include: {
            approver: {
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

    if (!expense) {
      throw new Error('Expense not found');
    }

    // Get approval rule
    const approvalRule = await prisma.approvalRule.findFirst({
      where: { companyId: expense.companyId },
    });

    if (!approvalRule) {
      // No rule, already handled in assign
      return { criteriaType: 'none' };
    }

    const approvals = expense.approvals;
    const totalApprovers = approvals.length;
    const approvedCount = approvals.filter(a => a.status === 'APPROVED').length;
    const rejectedCount = approvals.filter(a => a.status === 'REJECTED').length;
    const requiredApprovals = approvals.filter(a => a.isRequired);

    // Check if any required approver rejected
    const requiredRejected = requiredApprovals.some(a => a.status === 'REJECTED');
    if (requiredRejected) {
      return {
        result: 'rejected',
        reason: 'Required approver rejected the expense',
      };
    }

    // Check if all required approvers have approved
    const allRequiredApproved = requiredApprovals.every(a => a.status === 'APPROVED');
    if (!allRequiredApproved) {
      return {
        result: 'pending',
        reason: 'Waiting for required approvers',
      };
    }

    // If sequential, check if next approver's turn
    if (approvalRule.isSequential) {
      // Find first pending approval in sequence
      const pendingInSequence = approvals.find(a => a.status === 'PENDING');
      if (!pendingInSequence) {
        // All approved in sequence
        return {
          result: 'approved',
          reason: 'All sequential approvals completed',
        };
      }
      return {
        result: 'pending',
        reason: 'Waiting for sequential approval',
        nextApprover: pendingInSequence.approver,
      };
    }

    // Parallel approval: check percentage
    const approvalPercentage = (approvedCount / totalApprovers) * 100;
    if (approvalPercentage >= approvalRule.minApprovalPercentage) {
      return {
        result: 'approved',
        reason: `Approval threshold met: ${approvalPercentage.toFixed(0)}% >= ${approvalRule.minApprovalPercentage}%`,
      };
    }

    // Check if it's impossible to reach threshold
    const remainingApprovers = totalApprovers - approvedCount - rejectedCount;
    const maxPossibleApprovals = approvedCount + remainingApprovers;
    const maxPossiblePercentage = (maxPossibleApprovals / totalApprovers) * 100;

    if (maxPossiblePercentage < approvalRule.minApprovalPercentage) {
      return {
        result: 'rejected',
        reason: `Cannot reach approval threshold: max possible ${maxPossiblePercentage.toFixed(0)}% < required ${approvalRule.minApprovalPercentage}%`,
      };
    }

    return {
      result: 'pending',
      reason: `Pending more approvals: ${approvedCount}/${totalApprovers} approved (${approvalPercentage.toFixed(0)}%)`,
    };
  } catch (error) {
    console.error('Error checking approval criteria:', error);
    throw error;
  }
};

/**
 * Check if a user can approve/reject an expense
 */
const canUserApprove = async (expenseId, userId) => {
  try {
    const approval = await prisma.expenseApproval.findUnique({
      where: {
        expenseId_approverId: {
          expenseId,
          approverId: userId,
        },
      },
      include: {
        expense: {
          include: {
            approvals: {
              orderBy: { sequenceOrder: 'asc' },
            },
          },
        },
      },
    });

    if (!approval) {
      return {
        canApprove: false,
        reason: 'You are not an approver for this expense',
      };
    }

    if (approval.status !== 'PENDING') {
      return {
        canApprove: false,
        reason: `You have already ${approval.status.toLowerCase()} this expense`,
      };
    }

    // Get approval rule to check if sequential
    const approvalRule = await prisma.approvalRule.findFirst({
      where: { companyId: approval.expense.companyId },
    });

    if (!approvalRule) {
      return { canApprove: true };
    }

    // If sequential, check if it's their turn
    if (approvalRule.isSequential) {
      const allApprovals = approval.expense.approvals;
      
      // Find first pending approval in sequence
      const firstPending = allApprovals
        .filter(a => a.status === 'PENDING')
        .sort((a, b) => a.sequenceOrder - b.sequenceOrder)[0];

      if (firstPending && firstPending.id !== approval.id) {
        return {
          canApprove: false,
          reason: 'Sequential approval: waiting for previous approver',
          nextApprover: firstPending.approverId,
        };
      }
    }

    return { canApprove: true };
  } catch (error) {
    console.error('Error checking if user can approve:', error);
    throw error;
  }
};

module.exports = {
  assignApprovers,
  checkApprovalCriteria,
  canUserApprove,
};
