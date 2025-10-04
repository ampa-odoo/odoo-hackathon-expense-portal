const prisma = require('../config/database');
const { assignApprovers } = require('../services/approvalWorkflowService');

/**
 * POST /expenses
 * Create a new draft expense
 */
const createExpense = async (req, res) => {
  try {
    const {
      description,
      category,
      date,
      paidBy,
      remarks,
      amount,
    } = req.body;
    const user = req.user;

    // Validation
    if (!description || !category || !date || !paidBy || !amount) {
      return res.status(400).json({
        error: 'Description, category, date, paidBy, and amount are required',
      });
    }

    // Validate amount
    const expenseAmount = parseFloat(amount);
    if (isNaN(expenseAmount) || expenseAmount <= 0) {
      return res.status(400).json({
        error: 'Amount must be a positive number',
      });
    }

    // Validate date
    const expenseDate = new Date(date);
    if (isNaN(expenseDate.getTime())) {
      return res.status(400).json({
        error: 'Invalid date format',
      });
    }

    // Get company currency
    const company = await prisma.company.findUnique({
      where: { id: user.companyId },
    });

    // Create expense in transaction with history entry
    const result = await prisma.$transaction(async (tx) => {
      const expense = await tx.expense.create({
        data: {
          employeeId: user.id,
          companyId: user.companyId,
          description,
          category,
          date: expenseDate,
          paidBy,
          remarks: remarks || null,
          amount: expenseAmount,
          currency: company.currency,
          status: 'DRAFT',
        },
      });

      // Add history entry
      await tx.expenseHistory.create({
        data: {
          expenseId: expense.id,
          action: 'created',
          comments: 'Expense created as draft',
          actorId: user.id,
        },
      });

      return expense;
    });

    res.status(201).json({
      message: 'Expense created successfully',
      expense: result,
    });
  } catch (error) {
    console.error('Create expense error:', error);
    res.status(500).json({
      error: 'Failed to create expense. Please try again.',
    });
  }
};

/**
 * PUT /expenses/:id/submit
 * Submit a draft expense for approval
 */
const submitExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;

    // Find expense
    const expense = await prisma.expense.findUnique({
      where: { id },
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

    // Check ownership
    if (expense.employeeId !== user.id) {
      return res.status(403).json({
        error: 'You can only submit your own expenses',
      });
    }

    // Check status
    if (expense.status !== 'DRAFT') {
      return res.status(400).json({
        error: `Cannot submit expense with status: ${expense.status}`,
      });
    }

    // Update expense status and add history
    const result = await prisma.$transaction(async (tx) => {
      const updatedExpense = await tx.expense.update({
        where: { id },
        data: { status: 'SUBMITTED' },
        include: {
          employee: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
            },
          },
          history: {
            orderBy: { createdAt: 'desc' },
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

      // Add history entry
      await tx.expenseHistory.create({
        data: {
          expenseId: id,
          action: 'submitted',
          comments: 'Expense submitted for approval',
          actorId: user.id,
        },
      });

      return updatedExpense;
    });

    // Trigger approval workflow - assign approvers based on rules
    try {
      const workflowResult = await assignApprovers(id, expense);
      console.log('Approval workflow triggered:', workflowResult);
    } catch (error) {
      console.error('Error in approval workflow:', error);
      // Don't fail the submission if workflow assignment fails
    }

    // Fetch updated expense with approvals
    const expenseWithApprovals = await prisma.expense.findUnique({
      where: { id },
      include: {
        employee: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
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
          orderBy: { createdAt: 'desc' },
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
      message: 'Expense submitted successfully',
      expense: expenseWithApprovals,
    });
  } catch (error) {
    console.error('Submit expense error:', error);
    res.status(500).json({
      error: 'Failed to submit expense. Please try again.',
    });
  }
};

/**
 * GET /expenses/me
 * Get all expenses for the logged-in employee
 */
const getMyExpenses = async (req, res) => {
  try {
    const user = req.user;
    const { status } = req.query;

    const whereClause = {
      employeeId: user.id,
    };

    // Filter by status if provided
    if (status) {
      const validStatuses = ['DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED'];
      if (!validStatuses.includes(status.toUpperCase())) {
        return res.status(400).json({
          error: 'Invalid status. Must be DRAFT, SUBMITTED, APPROVED, or REJECTED',
        });
      }
      whereClause.status = status.toUpperCase();
    }

    const expenses = await prisma.expense.findMany({
      where: whereClause,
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
      orderBy: { createdAt: 'desc' },
    });

    // Group expenses by status for summary
    const summary = {
      total: expenses.length,
      draft: expenses.filter(e => e.status === 'DRAFT').length,
      submitted: expenses.filter(e => e.status === 'SUBMITTED').length,
      approved: expenses.filter(e => e.status === 'APPROVED').length,
      rejected: expenses.filter(e => e.status === 'REJECTED').length,
    };

    res.status(200).json({
      expenses,
      summary,
    });
  } catch (error) {
    console.error('Get my expenses error:', error);
    res.status(500).json({
      error: 'Failed to fetch expenses. Please try again.',
    });
  }
};

/**
 * GET /expenses/:id
 * Get expense details with history
 */
const getExpenseById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;

    const expense = await prisma.expense.findUnique({
      where: { id },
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

    if (!expense) {
      return res.status(404).json({
        error: 'Expense not found',
      });
    }

    // Check access: employee can see own expenses, managers can see their team's expenses
    const hasAccess =
      expense.employeeId === user.id ||
      user.role === 'ADMIN' ||
      (user.role === 'MANAGER' && expense.companyId === user.companyId);

    if (!hasAccess) {
      return res.status(403).json({
        error: 'You do not have permission to view this expense',
      });
    }

    res.status(200).json({ expense });
  } catch (error) {
    console.error('Get expense error:', error);
    res.status(500).json({
      error: 'Failed to fetch expense. Please try again.',
    });
  }
};

/**
 * PUT /expenses/:id
 * Update a draft expense
 */
const updateExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      description,
      category,
      date,
      paidBy,
      remarks,
      amount,
    } = req.body;
    const user = req.user;

    // Find expense
    const expense = await prisma.expense.findUnique({
      where: { id },
    });

    if (!expense) {
      return res.status(404).json({
        error: 'Expense not found',
      });
    }

    // Check ownership
    if (expense.employeeId !== user.id) {
      return res.status(403).json({
        error: 'You can only update your own expenses',
      });
    }

    // Check status - can only update draft expenses
    if (expense.status !== 'DRAFT') {
      return res.status(400).json({
        error: 'Can only update draft expenses',
      });
    }

    // Validate amount if provided
    if (amount !== undefined) {
      const expenseAmount = parseFloat(amount);
      if (isNaN(expenseAmount) || expenseAmount <= 0) {
        return res.status(400).json({
          error: 'Amount must be a positive number',
        });
      }
    }

    // Validate date if provided
    if (date) {
      const expenseDate = new Date(date);
      if (isNaN(expenseDate.getTime())) {
        return res.status(400).json({
          error: 'Invalid date format',
        });
      }
    }

    // Update expense and add history
    const result = await prisma.$transaction(async (tx) => {
      const updatedExpense = await tx.expense.update({
        where: { id },
        data: {
          description: description || expense.description,
          category: category || expense.category,
          date: date ? new Date(date) : expense.date,
          paidBy: paidBy || expense.paidBy,
          remarks: remarks !== undefined ? remarks : expense.remarks,
          amount: amount !== undefined ? parseFloat(amount) : expense.amount,
        },
      });

      // Add history entry
      await tx.expenseHistory.create({
        data: {
          expenseId: id,
          action: 'updated',
          comments: 'Expense details updated',
          actorId: user.id,
        },
      });

      return updatedExpense;
    });

    res.status(200).json({
      message: 'Expense updated successfully',
      expense: result,
    });
  } catch (error) {
    console.error('Update expense error:', error);
    res.status(500).json({
      error: 'Failed to update expense. Please try again.',
    });
  }
};

/**
 * DELETE /expenses/:id
 * Delete a draft expense
 */
const deleteExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;

    // Find expense
    const expense = await prisma.expense.findUnique({
      where: { id },
    });

    if (!expense) {
      return res.status(404).json({
        error: 'Expense not found',
      });
    }

    // Check ownership
    if (expense.employeeId !== user.id) {
      return res.status(403).json({
        error: 'You can only delete your own expenses',
      });
    }

    // Check status - can only delete draft expenses
    if (expense.status !== 'DRAFT') {
      return res.status(400).json({
        error: 'Can only delete draft expenses',
      });
    }

    // Delete expense (history will be cascade deleted)
    await prisma.expense.delete({
      where: { id },
    });

    res.status(200).json({
      message: 'Expense deleted successfully',
    });
  } catch (error) {
    console.error('Delete expense error:', error);
    res.status(500).json({
      error: 'Failed to delete expense. Please try again.',
    });
  }
};

module.exports = {
  createExpense,
  submitExpense,
  getMyExpenses,
  getExpenseById,
  updateExpense,
  deleteExpense,
};
