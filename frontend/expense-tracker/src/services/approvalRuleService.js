import api from '../utils/api';

/**
 * Approval Rules Service
 * Handles all approval rules API calls (Admin only)
 */

/**
 * Get all approval rules
 * @returns {Promise} - { rules }
 */
export const getApprovalRules = async () => {
  try {
    const response = await api.get('/approval-rules');
    return {
      success: true,
      data: response.data.rules
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || error.message || 'Failed to fetch approval rules'
    };
  }
};

/**
 * Create a new approval rule
 * @param {Object} ruleData - { name, category, minAmount, maxAmount, approverRole, approverId?, isActive }
 * @returns {Promise} - { rule }
 */
export const createApprovalRule = async (ruleData) => {
  try {
    const response = await api.post('/approval-rules', ruleData);
    return {
      success: true,
      data: response.data.rule
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || error.message || 'Failed to create approval rule'
    };
  }
};

/**
 * Update an approval rule
 * @param {string} ruleId - Rule ID
 * @param {Object} ruleData - Updated rule data
 * @returns {Promise} - { rule }
 */
export const updateApprovalRule = async (ruleId, ruleData) => {
  try {
    const response = await api.put(`/approval-rules/${ruleId}`, ruleData);
    return {
      success: true,
      data: response.data.rule
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || error.message || 'Failed to update approval rule'
    };
  }
};

/**
 * Delete an approval rule
 * @param {string} ruleId - Rule ID
 * @returns {Promise} - { message }
 */
export const deleteApprovalRule = async (ruleId) => {
  try {
    const response = await api.delete(`/approval-rules/${ruleId}`);
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || error.message || 'Failed to delete approval rule'
    };
  }
};

/**
 * Get approval rule by ID
 * @param {string} ruleId - Rule ID
 * @returns {Promise} - { rule }
 */
export const getApprovalRuleById = async (ruleId) => {
  try {
    const response = await api.get(`/approval-rules/${ruleId}`);
    return {
      success: true,
      data: response.data.rule
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || error.message || 'Failed to fetch approval rule'
    };
  }
};