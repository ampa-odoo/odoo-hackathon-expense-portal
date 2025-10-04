import api from '../utils/api';

/**
 * Expense Service
 * Handles all expense-related API calls
 */

/**
 * Get current user's expenses
 * @returns {Promise} - { expenses }
 */
export const getMyExpenses = async () => {
  try {
    const response = await api.get('/expenses/me');
    return {
      success: true,
      data: response.data.expenses
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || error.message || 'Failed to fetch expenses'
    };
  }
};

/**
 * Create a new expense
 * @param {Object} expenseData - { title, amount, currency, category, description, receiptUrl }
 * @returns {Promise} - { expense }
 */
export const createExpense = async (expenseData) => {
  try {
    const response = await api.post('/expenses', expenseData);
    return {
      success: true,
      data: response.data.expense
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || error.message || 'Failed to create expense'
    };
  }
};

/**
 * Update an expense
 * @param {string} id - Expense ID
 * @param {Object} expenseData - Updated expense data
 * @returns {Promise} - { expense }
 */
export const updateExpense = async (id, expenseData) => {
  try {
    const response = await api.put(`/expenses/${id}`, expenseData);
    return {
      success: true,
      data: response.data.expense
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || error.message || 'Failed to update expense'
    };
  }
};

/**
 * Delete an expense
 * @param {string} id - Expense ID
 * @returns {Promise}
 */
export const deleteExpense = async (id) => {
  try {
    await api.delete(`/expenses/${id}`);
    return {
      success: true,
      message: 'Expense deleted successfully'
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || error.message || 'Failed to delete expense'
    };
  }
};

/**
 * Submit an expense for approval
 * @param {string} id - Expense ID
 * @returns {Promise} - { expense }
 */
export const submitExpense = async (id) => {
  try {
    const response = await api.put(`/expenses/${id}/submit`);
    return {
      success: true,
      data: response.data.expense
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || error.message || 'Failed to submit expense'
    };
  }
};

/**
 * Get expense by ID
 * @param {string} id - Expense ID
 * @returns {Promise} - { expense }
 */
export const getExpenseById = async (id) => {
  try {
    const response = await api.get(`/expenses/${id}`);
    return {
      success: true,
      data: response.data.expense
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || error.message || 'Failed to fetch expense'
    };
  }
};