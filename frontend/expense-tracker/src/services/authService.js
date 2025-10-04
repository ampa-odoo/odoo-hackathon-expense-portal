import api from '../utils/api';

/**
 * Authentication Service
 * Handles all auth-related API calls
 */

/**
 * User signup
 * @param {Object} signupData - { name, email, password, confirmPassword, country, companyName }
 * @returns {Promise} - { token, user, company }
 */
export const signup = async (signupData) => {
  try {
    const response = await api.post('/auth/signup', signupData);
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || error.message || 'Signup failed'
    };
  }
};

/**
 * User login
 * @param {string} email
 * @param {string} password
 * @returns {Promise} - { token, user, company }
 */
export const login = async (email, password) => {
  try {
    const response = await api.post('/auth/login', { email, password });
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || error.message || 'Login failed'
    };
  }
};

/**
 * Forgot password
 * @param {string} email
 * @returns {Promise}
 */
export const forgotPassword = async (email) => {
  try {
    const response = await api.post('/auth/forgot-password', { email });
    return {
      success: true,
      message: response.data.message
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || error.message || 'Password reset failed'
    };
  }
};

/**
 * Get current user details
 * @returns {Promise} - { user }
 */
export const getCurrentUser = async () => {
  try {
    const response = await api.get('/auth/me');
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || error.message || 'Failed to fetch user'
    };
  }
};

/**
 * Set password (for new users created by admin)
 * @param {string} token
 * @param {string} password
 * @param {string} confirmPassword
 * @returns {Promise}
 */
export const setPassword = async (token, password, confirmPassword) => {
  try {
    const response = await api.post('/auth/set-password', {
      token,
      password,
      confirmPassword
    });
    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || error.message || 'Failed to set password'
    };
  }
};
