import api from '../utils/api';

/**
 * User Management Service
 * Handles all user-related API calls for admin functionality
 */

// Get all users in the company
export const getAllUsers = async () => {
  const response = await api.get('/admin/users');
  return response.data;
};

// Create a new user (admin only)
export const createUser = async (userData) => {
  const response = await api.post('/admin/users', userData);
  return response.data;
};

// Change user role (admin only)
export const changeUserRole = async (userId, role) => {
  const response = await api.put(`/admin/users/${userId}/role`, { role });
  return response.data;
};

// Assign manager to employee
export const assignManager = async (employeeId, managerId) => {
  const response = await api.post(`/admin/users/${employeeId}/manager`, { managerId });
  return response.data;
};

// Remove manager from employee
export const removeManager = async (employeeId, managerId) => {
  const response = await api.delete(`/admin/users/${employeeId}/manager/${managerId}`);
  return response.data;
};

export default {
  getAllUsers,
  createUser,
  changeUserRole,
  assignManager,
  removeManager
};
