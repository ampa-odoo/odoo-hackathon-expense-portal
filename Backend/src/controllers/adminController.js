const prisma = require('../config/database');

/**
 * GET /admin/expenses
 * Get all expenses for the admin's company with filtering and sorting
 */
const getAllCompanyExpenses = async (req, res) => {
  try {
    const adminUser = req.user;
    const { status, employeeId, category, sortBy, order, page, limit } = req.query;

    // Build where clause
    const whereClause = {
      companyId: adminUser.companyId,
    };

    // Filter by status
    if (status) {
      const validStatuses = ['DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED'];
      if (validStatuses.includes(status.toUpperCase())) {
        whereClause.status = status.toUpperCase();
      }
    }

    // Filter by employee
    if (employeeId) {
      whereClause.employeeId = employeeId;
    }

    // Filter by category
    if (category) {
      whereClause.category = category;
    }

    // Pagination
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 50;
    const skip = (pageNum - 1) * limitNum;

    // Sorting
    let orderBy = { createdAt: 'desc' }; // Default sort
    if (sortBy) {
      const orderDirection = order?.toLowerCase() === 'asc' ? 'asc' : 'desc';
      switch (sortBy) {
        case 'date':
          orderBy = { date: orderDirection };
          break;
        case 'amount':
          orderBy = { amount: orderDirection };
          break;
        case 'status':
          orderBy = { status: orderDirection };
          break;
        case 'employee':
          orderBy = { employee: { name: orderDirection } };
          break;
        default:
          orderBy = { createdAt: orderDirection };
      }
    }

    // Fetch expenses with pagination
    const [expenses, totalCount] = await Promise.all([
      prisma.expense.findMany({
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
            orderBy: { createdAt: 'desc' },
            take: 5, // Only get last 5 history entries for list view
          },
        },
        orderBy,
        skip,
        take: limitNum,
      }),
      prisma.expense.count({ where: whereClause }),
    ]);

    // Calculate statistics
    const stats = await prisma.expense.groupBy({
      by: ['status'],
      where: { companyId: adminUser.companyId },
      _count: { status: true },
      _sum: { amount: true },
    });

    const statistics = {
      total: totalCount,
      byStatus: stats.reduce((acc, item) => {
        acc[item.status.toLowerCase()] = {
          count: item._count.status,
          total: item._sum.amount || 0,
        };
        return acc;
      }, {}),
    };

    res.status(200).json({
      expenses,
      pagination: {
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(totalCount / limitNum),
        totalCount,
      },
      statistics,
    });
  } catch (error) {
    console.error('Get all company expenses error:', error);
    res.status(500).json({
      error: 'Failed to fetch expenses. Please try again.',
    });
  }
};

/**
 * PUT /admin/expenses/:id/override
 * Admin override approval - force approve or reject an expense
 */
const overrideExpenseApproval = async (req, res) => {
  try {
    const { id } = req.params;
    const { action, reason } = req.body;
    const adminUser = req.user;

    // Validation
    if (!action || !['approve', 'reject'].includes(action.toLowerCase())) {
      return res.status(400).json({
        error: 'Action must be either "approve" or "reject"',
      });
    }

    if (!reason || reason.trim().length === 0) {
      return res.status(400).json({
        error: 'Reason is required for admin override',
      });
    }

    const overrideAction = action.toLowerCase();

    // Find expense
    const expense = await prisma.expense.findUnique({
      where: { id },
      include: {
        employee: {
          select: {
            id: true,
            name: true,
            email: true,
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
        },
      },
    });

    if (!expense) {
      return res.status(404).json({
        error: 'Expense not found',
      });
    }

    // Check if expense belongs to admin's company
    if (expense.companyId !== adminUser.companyId) {
      return res.status(403).json({
        error: 'Cannot override expenses from other companies',
      });
    }

    // Check if expense is in a state that can be overridden
    if (expense.status === 'DRAFT') {
      return res.status(400).json({
        error: 'Cannot override draft expenses. Employee must submit first.',
      });
    }

    // Perform override in transaction
    const result = await prisma.$transaction(async (tx) => {
      const newStatus = overrideAction === 'approve' ? 'APPROVED' : 'REJECTED';

      // Update expense status
      const updatedExpense = await tx.expense.update({
        where: { id },
        data: { status: newStatus },
      });

      // Update all pending approvals to match override
      await tx.expenseApproval.updateMany({
        where: {
          expenseId: id,
          status: 'PENDING',
        },
        data: {
          status: newStatus === 'APPROVED' ? 'APPROVED' : 'REJECTED',
          comments: `Admin override: ${reason}`,
        },
      });

      // Add history entry
      await tx.expenseHistory.create({
        data: {
          expenseId: id,
          action: `admin_override_${overrideAction}`,
          comments: `Admin ${adminUser.name} overrode approval: ${reason}`,
          actorId: adminUser.id,
        },
      });

      return updatedExpense;
    });

    // Fetch updated expense with full details
    const updatedExpense = await prisma.expense.findUnique({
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
      message: `Expense ${overrideAction === 'approve' ? 'approved' : 'rejected'} by admin override`,
      expense: updatedExpense,
      override: {
        action: overrideAction,
        reason,
        overriddenBy: {
          id: adminUser.id,
          name: adminUser.name,
          email: adminUser.email,
          role: adminUser.role,
        },
      },
    });
  } catch (error) {
    console.error('Override expense approval error:', error);
    res.status(500).json({
      error: 'Failed to override approval. Please try again.',
    });
  }
};

/**
 * GET /admin/dashboard/stats
 * Get dashboard statistics for admin
 */
const getDashboardStats = async (req, res) => {
  try {
    const adminUser = req.user;

    // Get expense statistics
    const [
      totalExpenses,
      pendingExpenses,
      approvedExpenses,
      rejectedExpenses,
      totalAmount,
      recentExpenses,
    ] = await Promise.all([
      prisma.expense.count({
        where: { companyId: adminUser.companyId },
      }),
      prisma.expense.count({
        where: {
          companyId: adminUser.companyId,
          status: 'SUBMITTED',
        },
      }),
      prisma.expense.count({
        where: {
          companyId: adminUser.companyId,
          status: 'APPROVED',
        },
      }),
      prisma.expense.count({
        where: {
          companyId: adminUser.companyId,
          status: 'REJECTED',
        },
      }),
      prisma.expense.aggregate({
        where: {
          companyId: adminUser.companyId,
          status: 'APPROVED',
        },
        _sum: { amount: true },
      }),
      prisma.expense.findMany({
        where: { companyId: adminUser.companyId },
        include: {
          employee: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
    ]);

    // Get user statistics
    const totalUsers = await prisma.user.count({
      where: { companyId: adminUser.companyId },
    });

    // Get approval rules count
    const totalRules = await prisma.approvalRule.count({
      where: { companyId: adminUser.companyId },
    });

    // Get expenses by category
    const expensesByCategory = await prisma.expense.groupBy({
      by: ['category'],
      where: { companyId: adminUser.companyId },
      _count: { category: true },
      _sum: { amount: true },
    });

    res.status(200).json({
      expenses: {
        total: totalExpenses,
        pending: pendingExpenses,
        approved: approvedExpenses,
        rejected: rejectedExpenses,
        totalApprovedAmount: totalAmount._sum.amount || 0,
      },
      users: {
        total: totalUsers,
      },
      approvalRules: {
        total: totalRules,
      },
      byCategory: expensesByCategory.map(cat => ({
        category: cat.category,
        count: cat._count.category,
        totalAmount: cat._sum.amount || 0,
      })),
      recentExpenses,
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      error: 'Failed to fetch dashboard statistics. Please try again.',
    });
  }
};

module.exports = {
  getAllCompanyExpenses,
  overrideExpenseApproval,
  getDashboardStats,
};
