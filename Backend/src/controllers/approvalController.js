const prisma = require('../config/database');
const { canUserApprove } = require('../services/approvalWorkflowService');
const { evaluateApproval } = require('../services/approvalEvaluationService');

/**
 * GET /approvals
 * Get all pending approvals for the logged-in user
 */
const getMyPendingApprovals = async (req, res) => {
  try {
    const user = req.user;

    const approvals = await prisma.expenseApproval.findMany({
      where: {
        approverId: user.id,
        status: 'PENDING',
      },
      include: {
        expense: {
          include: {
            employee: {
              select: {
                id: true,
                name: true,
                email: true,
                role: true,
              },
            },
            company: {
              select: {
                id: true,
                name: true,
                currency: true,
              },
            },
            approvals: {
              include: {
                approver: {
                  select: {
                    id: true,
                    name: true,
                    role: true,
                  },
                },
              },
              orderBy: { sequenceOrder: 'asc' },
            },
          },
        },
        approver: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    // Transform to more readable format
    const formattedApprovals = approvals.map(approval => ({
      approvalId: approval.id,
      expense: {
        id: approval.expense.id,
        description: approval.expense.description,
        category: approval.expense.category,
        amount: approval.expense.amount,
        currency: approval.expense.currency,
        date: approval.expense.date,
        status: approval.expense.status,
        employee: approval.expense.employee,
        company: approval.expense.company,
        createdAt: approval.expense.createdAt,
      },
      myApprovalStatus: approval.status,
      mySequenceOrder: approval.sequenceOrder,
      isRequired: approval.isRequired,
      allApprovals: approval.expense.approvals,
      createdAt: approval.createdAt,
    }));

    res.status(200).json({
      approvals: formattedApprovals,
      total: formattedApprovals.length,
    });
  } catch (error) {
    console.error('Get pending approvals error:', error);
    res.status(500).json({
      error: 'Failed to fetch pending approvals. Please try again.',
    });
  }
};

/**
 * PUT /approvals/:expenseId
 * Approve or reject an expense
 */
const approveOrRejectExpense = async (req, res) => {
  try {
    const { expenseId } = req.params;
    const { action, comments } = req.body;
    const user = req.user;

    // Validation
    if (!action || !['approve', 'reject'].includes(action.toLowerCase())) {
      return res.status(400).json({
        error: 'Action must be either "approve" or "reject"',
      });
    }

    const approvalAction = action.toLowerCase();

    // Check if expense exists
    const expense = await prisma.expense.findUnique({
      where: { id: expenseId },
      include: {
        employee: true,
        company: true,
      },
    });

    if (!expense) {
      return res.status(404).json({
        error: 'Expense not found',
      });
    }

    // Check if expense is in SUBMITTED status
    if (expense.status !== 'SUBMITTED') {
      return res.status(400).json({
        error: `Cannot ${approvalAction} expense with status: ${expense.status}`,
      });
    }

    // Check if user can approve this expense
    const canApprove = await canUserApprove(expenseId, user.id);
    if (!canApprove.canApprove) {
      return res.status(403).json({
        error: canApprove.reason,
      });
    }

    // Update approval status in transaction
    const result = await prisma.$transaction(async (tx) => {
      // Update the approval record
      const updatedApproval = await tx.expenseApproval.update({
        where: {
          expenseId_approverId: {
            expenseId,
            approverId: user.id,
          },
        },
        data: {
          status: approvalAction === 'approve' ? 'APPROVED' : 'REJECTED',
          comments: comments || null,
        },
      });

      // Add history entry
      await tx.expenseHistory.create({
        data: {
          expenseId,
          action: approvalAction === 'approve' ? 'approved_by' : 'rejected_by',
          comments: comments || `${approvalAction === 'approve' ? 'Approved' : 'Rejected'} by ${user.name}`,
          actorId: user.id,
        },
      });

      return updatedApproval;
    });

    // Evaluate approval using enhanced evaluation service
    const evaluation = await evaluateApproval(expenseId);
    console.log('Approval evaluation:', evaluation);

    // Update expense status if evaluation is complete
    if (!evaluation.skipUpdate) {
      if (evaluation.result === 'approved') {
        await prisma.$transaction(async (tx) => {
          await tx.expense.update({
            where: { id: expenseId },
            data: { status: 'APPROVED' },
          });

          await tx.expenseHistory.create({
            data: {
              expenseId,
              action: 'approved',
              comments: evaluation.reason,
              actorId: user.id,
            },
          });
        });
      } else if (evaluation.result === 'rejected') {
        await prisma.$transaction(async (tx) => {
          await tx.expense.update({
            where: { id: expenseId },
            data: { status: 'REJECTED' },
          });

          await tx.expenseHistory.create({
            data: {
              expenseId,
              action: 'rejected',
              comments: evaluation.reason,
              actorId: user.id,
            },
          });
        });
      }
    }

    // Fetch updated expense with all details
    const updatedExpense = await prisma.expense.findUnique({
      where: { id: expenseId },
      include: {
        employee: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
        company: {
          select: {
            id: true,
            name: true,
            currency: true,
          },
        },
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
        history: {
          orderBy: { createdAt: 'asc' },
          include: {
            actor: {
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
    });

    res.status(200).json({
      message: `Expense ${approvalAction}d successfully`,
      expense: updatedExpense,
      evaluation: {
        result: evaluation.result,
        reason: evaluation.reason,
        ruleType: evaluation.ruleType || 'unknown',
      },
    });
  } catch (error) {
    console.error('Approve/Reject expense error:', error);
    res.status(500).json({
      error: 'Failed to process approval. Please try again.',
    });
  }
};

/**
 * GET /approvals/history
 * Get approval history for the logged-in user
 */
const getMyApprovalHistory = async (req, res) => {
  try {
    const user = req.user;

    const approvals = await prisma.expenseApproval.findMany({
      where: {
        approverId: user.id,
        status: { in: ['APPROVED', 'REJECTED'] },
      },
      include: {
        expense: {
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
      orderBy: { updatedAt: 'desc' },
    });

    res.status(200).json({
      approvals,
      total: approvals.length,
    });
  } catch (error) {
    console.error('Get approval history error:', error);
    res.status(500).json({
      error: 'Failed to fetch approval history. Please try again.',
    });
  }
};

module.exports = {
  getMyPendingApprovals,
  approveOrRejectExpense,
  getMyApprovalHistory,
};
