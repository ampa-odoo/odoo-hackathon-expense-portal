import api from '../utils/api';

/**
 * Get all pending approvals for the logged-in manager
 */
export const getMyPendingApprovals = async () => {
  const response = await api.get('/approvals');
  return response.data;
};

/**
 * Get approval history for the logged-in manager
 */
export const getMyApprovalHistory = async () => {
  const response = await api.get('/approvals/history');
  return response.data;
};

/**
 * Approve an expense
 */
export const approveExpense = async (expenseId, comments = '') => {
  const response = await api.put(`/approvals/${expenseId}`, {
    action: 'approve',
    comments
  });
  return response.data;
};

/**
 * Reject an expense
 */
export const rejectExpense = async (expenseId, comments) => {
  const response = await api.put(`/approvals/${expenseId}`, {
    action: 'reject',
    comments
  });
  return response.data;
};
