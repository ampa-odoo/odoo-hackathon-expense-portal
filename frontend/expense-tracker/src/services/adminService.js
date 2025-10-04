import api from '../utils/api';

/**
 * Admin Service
 * Handles all admin-related API calls
 */

/**
 * Get dashboard statistics
 * @returns {Promise} - { stats }
 */
export const getDashboardStats = async () => {
  try {
    const response = await api.get('/admin/dashboard/stats');
    return {
      success: true,
      data: response.data.stats
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || error.message || 'Failed to fetch dashboard stats'
    };
  }
};

/**
 * Get all company expenses
 * @returns {Promise} - { expenses }
 */
export const getAllCompanyExpenses = async () => {
  try {
    const response = await api.get('/admin/expenses');
    return {
      success: true,
      data: response.data.expenses
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || error.message || 'Failed to fetch company expenses'
    };
  }
};

/**
 * Override expense approval (admin only)
 * @param {string} expenseId - Expense ID
 * @param {string} action - 'approve' or 'reject'
 * @param {string} reason - Reason for override
 * @returns {Promise} - { expense }
 */
export const overrideExpenseApproval = async (expenseId, action, reason) => {
  try {
    const response = await api.put(`/admin/expenses/${expenseId}/override`, {
      action,
      reason
    });
    return {
      success: true,
      data: response.data.expense
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || error.message || 'Failed to override expense approval'
    };
  }
};