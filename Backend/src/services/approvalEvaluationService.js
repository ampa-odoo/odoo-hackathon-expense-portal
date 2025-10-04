const prisma = require('../config/database');

/**
 * Main evaluation function - evaluates all approval rules
 * Called after each approval/rejection action
 */
const evaluateApproval = async (expenseId) => {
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

    // If expense already approved or rejected, no need to evaluate
    if (expense.status === 'APPROVED' || expense.status === 'REJECTED') {
      return {
        result: expense.status.toLowerCase(),
        reason: 'Expense already processed',
        skipUpdate: true,
      };
    }

    // Get approval rule for the company
    const approvalRule = await prisma.approvalRule.findFirst({
      where: { companyId: expense.companyId },
    });

    if (!approvalRule) {
      // No rule = no evaluation needed (was auto-approved on submit)
      return {
        result: 'pending',
        reason: 'No approval rule configured',
      };
    }

    const approvals = expense.approvals;
    const totalApprovers = approvals.length;

    // Get approval counts
    const approvedApprovals = approvals.filter(a => a.status === 'APPROVED');
    const rejectedApprovals = approvals.filter(a => a.status === 'REJECTED');
    const approvedCount = approvedApprovals.length;
    const rejectedCount = rejectedApprovals.length;

    // Get required and auto-approve approvals
    const requiredApprovals = approvals.filter(a => a.isRequired);
    const autoApproveApprovals = approvals.filter(a => a.canAutoApprove);

    // RULE 1: Specific Approver Rule - Auto-Approve
    // If any auto-approve approver has approved, expense is immediately approved
    const autoApprover = autoApproveApprovals.find(a => a.status === 'APPROVED');
    if (autoApprover) {
      return {
        result: 'approved',
        reason: `Auto-approved by ${autoApprover.approver.name} (${autoApprover.approver.role})`,
        ruleType: 'specific_approver',
        autoApprover: autoApprover.approver,
      };
    }

    // RULE 2: Rejection Rules
    // Check if any auto-approve approver rejected
    const autoApproverRejected = autoApproveApprovals.find(a => a.status === 'REJECTED');
    if (autoApproverRejected) {
      return {
        result: 'rejected',
        reason: `Auto-rejected by ${autoApproverRejected.approver.name} (${autoApproverRejected.approver.role})`,
        ruleType: 'specific_approver',
        rejector: autoApproverRejected.approver,
      };
    }

    // Check if any required approver rejected
    const requiredRejected = requiredApprovals.find(a => a.status === 'REJECTED');
    if (requiredRejected) {
      return {
        result: 'rejected',
        reason: `Required approver ${requiredRejected.approver.name} rejected`,
        ruleType: 'required_approver',
        rejector: requiredRejected.approver,
      };
    }

    // Check if all required approvers have approved
    const allRequiredApproved = requiredApprovals.every(a => a.status === 'APPROVED');
    if (!allRequiredApproved) {
      const pendingRequired = requiredApprovals.filter(a => a.status === 'PENDING');
      return {
        result: 'pending',
        reason: `Waiting for ${pendingRequired.length} required approver(s)`,
        ruleType: 'required_approver',
        pendingApprovers: pendingRequired.map(a => a.approver),
      };
    }

    // RULE 3: Sequential Approval
    if (approvalRule.isSequential) {
      return evaluateSequentialApproval(approvals, totalApprovers);
    }

    // RULE 4: Percentage Rule (Parallel Approval)
    // All required approvers have approved, now check percentage
    const approvalPercentage = (approvedCount / totalApprovers) * 100;
    
    if (approvalPercentage >= approvalRule.minApprovalPercentage) {
      return {
        result: 'approved',
        reason: `Approval threshold met: ${approvedCount}/${totalApprovers} (${approvalPercentage.toFixed(0)}%) >= ${approvalRule.minApprovalPercentage}%`,
        ruleType: 'percentage',
        approvedCount,
        totalApprovers,
        percentage: approvalPercentage,
      };
    }

    // RULE 5: Check if it's impossible to reach threshold
    const remainingApprovers = totalApprovers - approvedCount - rejectedCount;
    const maxPossibleApprovals = approvedCount + remainingApprovers;
    const maxPossiblePercentage = (maxPossibleApprovals / totalApprovers) * 100;

    if (maxPossiblePercentage < approvalRule.minApprovalPercentage) {
      return {
        result: 'rejected',
        reason: `Cannot reach approval threshold: max possible ${maxPossiblePercentage.toFixed(0)}% < required ${approvalRule.minApprovalPercentage}%`,
        ruleType: 'percentage',
        approvedCount,
        rejectedCount,
        remainingApprovers,
        maxPossiblePercentage,
      };
    }

    // RULE 6: HYBRID - Still pending, waiting for more approvals
    return {
      result: 'pending',
      reason: `Pending: ${approvedCount}/${totalApprovers} approved (${approvalPercentage.toFixed(0)}%), need ${approvalRule.minApprovalPercentage}%`,
      ruleType: 'percentage',
      approvedCount,
      totalApprovers,
      percentage: approvalPercentage,
      remainingNeeded: Math.ceil((approvalRule.minApprovalPercentage / 100) * totalApprovers) - approvedCount,
    };
  } catch (error) {
    console.error('Error evaluating approval:', error);
    throw error;
  }
};

/**
 * Evaluate sequential approval
 */
const evaluateSequentialApproval = (approvals, totalApprovers) => {
  // Find first pending approval in sequence
  const pendingInSequence = approvals.find(a => a.status === 'PENDING');
  
  if (!pendingInSequence) {
    // All approved in sequence
    return {
      result: 'approved',
      reason: 'All sequential approvals completed',
      ruleType: 'sequential',
    };
  }

  // Check if any previous in sequence rejected
  const rejectedInSequence = approvals.find(a => a.status === 'REJECTED');
  if (rejectedInSequence) {
    return {
      result: 'rejected',
      reason: `Sequential approval rejected by ${rejectedInSequence.approver.name}`,
      ruleType: 'sequential',
      rejector: rejectedInSequence.approver,
    };
  }

  return {
    result: 'pending',
    reason: `Waiting for sequential approval from ${pendingInSequence.approver.name}`,
    ruleType: 'sequential',
    nextApprover: pendingInSequence.approver,
  };
};

/**
 * Get evaluation summary for an expense
 */
const getEvaluationSummary = async (expenseId) => {
  try {
    const evaluation = await evaluateApproval(expenseId);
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

    return {
      expenseId,
      currentStatus: expense.status,
      evaluationResult: evaluation.result,
      evaluationReason: evaluation.reason,
      ruleType: evaluation.ruleType,
      approvals: {
        total: expense.approvals.length,
        approved: expense.approvals.filter(a => a.status === 'APPROVED').length,
        rejected: expense.approvals.filter(a => a.status === 'REJECTED').length,
        pending: expense.approvals.filter(a => a.status === 'PENDING').length,
      },
      details: evaluation,
    };
  } catch (error) {
    console.error('Error getting evaluation summary:', error);
    throw error;
  }
};

/**
 * Check which rules would apply to an expense
 */
const getApplicableRules = async (expenseId) => {
  try {
    const expense = await prisma.expense.findUnique({
      where: { id: expenseId },
      include: {
        approvals: true,
      },
    });

    const approvalRule = await prisma.approvalRule.findFirst({
      where: { companyId: expense.companyId },
    });

    if (!approvalRule) {
      return {
        hasRules: false,
        message: 'No approval rules configured',
      };
    }

    const rules = [];

    // Check for auto-approve approvers
    const autoApprovers = expense.approvals.filter(a => a.canAutoApprove);
    if (autoApprovers.length > 0) {
      rules.push({
        type: 'specific_approver',
        description: `If any of ${autoApprovers.length} specific approver(s) approve, expense is auto-approved`,
        approvers: autoApprovers.length,
      });
    }

    // Check for required approvers
    const requiredApprovers = expense.approvals.filter(a => a.isRequired);
    if (requiredApprovers.length > 0) {
      rules.push({
        type: 'required_approver',
        description: `All ${requiredApprovers.length} required approver(s) must approve`,
        approvers: requiredApprovers.length,
      });
    }

    // Check for sequential
    if (approvalRule.isSequential) {
      rules.push({
        type: 'sequential',
        description: 'Approvers must approve in sequence order',
        totalApprovers: expense.approvals.length,
      });
    }

    // Check for percentage
    if (!approvalRule.isSequential && approvalRule.minApprovalPercentage < 100) {
      rules.push({
        type: 'percentage',
        description: `At least ${approvalRule.minApprovalPercentage}% of approvers must approve`,
        percentage: approvalRule.minApprovalPercentage,
        totalApprovers: expense.approvals.length,
        minApprovers: Math.ceil((approvalRule.minApprovalPercentage / 100) * expense.approvals.length),
      });
    }

    return {
      hasRules: true,
      rules,
      isSequential: approvalRule.isSequential,
      minApprovalPercentage: approvalRule.minApprovalPercentage,
    };
  } catch (error) {
    console.error('Error getting applicable rules:', error);
    throw error;
  }
};

module.exports = {
  evaluateApproval,
  getEvaluationSummary,
  getApplicableRules,
  evaluateSequentialApproval,
};
