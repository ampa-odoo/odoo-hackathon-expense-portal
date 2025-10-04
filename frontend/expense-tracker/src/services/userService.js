import api from '../utils/api';

/**
 * User Management Service
 * Handles all user management API calls (Admin only)
 */

/**
 * Get all users in the company
 * @returns {Promise} - { users }
 */
export const getAllUsers = async () => {
  try {
    const response = await api.get('/users');
    return {
      success: true,
      data: response.data.users
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || error.message || 'Failed to fetch users'
    };
  }
};

/**
 * Create a new user
 * @param {Object} userData - { name, email, role, managerId? }
 * @returns {Promise} - { user }
 */
export const createUser = async (userData) => {
  try {
    const response = await api.post('/users', userData);
    return {
      success: true,
      data: response.data.user
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || error.message || 'Failed to create user'
    };
  }
};

/**
 * Change user role
 * @param {string} userId - User ID
 * @param {string} role - New role (ADMIN, MANAGER, EMPLOYEE)
 * @returns {Promise} - { user }
 */
export const changeUserRole = async (userId, role) => {
  try {
    const response = await api.put(`/users/${userId}/role`, { role });
    return {
      success: true,
      data: response.data.user
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || error.message || 'Failed to change user role'
    };
  }
};

/**
 * Assign manager to user
 * @param {string} userId - User ID
 * @param {string} managerId - Manager ID
 * @returns {Promise} - { message }
 */
export const assignManager = async (userId, managerId) => {
  try {
    const response = await api.post(`/users/${userId}/manager`, { managerId });
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || error.message || 'Failed to assign manager'
    };
  }
};

/**
 * Remove manager from user
 * @param {string} userId - User ID
 * @param {string} managerId - Manager ID
 * @returns {Promise} - { message }
 */
export const removeManager = async (userId, managerId) => {
  try {
    const response = await api.delete(`/users/${userId}/manager/${managerId}`);
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || error.message || 'Failed to remove manager'
    };
  }
};