import api from '../utils/api';

/**
 * Approval Service
 * Handles all approval-related API calls
 */

/**
 * Get pending approvals for current user
 * @returns {Promise} - { approvals }
 */
export const getPendingApprovals = async () => {
  try {
    const response = await api.get('/approvals');
    return {
      success: true,
      data: response.data.approvals
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || error.message || 'Failed to fetch pending approvals'
    };
  }
};

/**
 * Get approval history for current user
 * @returns {Promise} - { approvals }
 */
export const getApprovalHistory = async () => {
  try {
    const response = await api.get('/approvals/history');
    return {
      success: true,
      data: response.data.approvals
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || error.message || 'Failed to fetch approval history'
    };
  }
};

/**
 * Approve or reject an expense
 * @param {string} expenseId - Expense ID
 * @param {string} action - 'approve' or 'reject'
 * @param {string} comments - Optional comments
 * @returns {Promise} - { approval }
 */
export const approveOrRejectExpense = async (expenseId, action, comments = '') => {
  try {
    const response = await api.put(`/approvals/${expenseId}`, {
      action,
      comments
    });
    return {
      success: true,
      data: response.data.approval
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || error.message || `Failed to ${action} expense`
    };
  }
};