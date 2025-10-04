import api from '../utils/api';

/**
 * Get all expenses for the current user
 */
export const getMyExpenses = async () => {
  const response = await api.get('/expenses/me');
  return response.data;
};

/**
 * Get a specific expense by ID
 */
export const getExpenseById = async (id) => {
  const response = await api.get(`/expenses/${id}`);
  return response.data;
};

/**
 * Create a new draft expense
 */
export const createExpense = async (expenseData) => {
  const response = await api.post('/expenses', expenseData);
  return response.data;
};

/**
 * Update an existing expense
 */
export const updateExpense = async (id, expenseData) => {
  const response = await api.put(`/expenses/${id}`, expenseData);
  return response.data;
};

/**
 * Delete an expense
 */
export const deleteExpense = async (id) => {
  const response = await api.delete(`/expenses/${id}`);
  return response.data;
};

/**
 * Submit expense for approval
 */
export const submitExpense = async (id) => {
  const response = await api.put(`/expenses/${id}/submit`);
  return response.data;
};
