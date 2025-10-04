import React, { createContext, useState, useEffect } from 'react';
import * as authService from '../services/authService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);

  // Mock user roles for development
  const mockUsers = {
    admin: {
      id: 1,
      name: 'Admin User',
      email: 'admin@company.com',
      role: 'admin',
      permissions: ['view_all_expenses', 'manage_users', 'view_reports', 'approve_expenses']
    },
    manager: {
      id: 2,
      name: 'Manager User',
      email: 'manager@company.com',
      role: 'manager',
      permissions: ['view_team_expenses', 'approve_expenses', 'view_reports']
    },
    employee: {
      id: 3,
      name: 'Employee User',
      email: 'employee@company.com',
      role: 'employee',
      permissions: ['create_expenses', 'view_own_expenses']
    }
  };

  useEffect(() => {
    // Check for stored authentication
    const storedUser = localStorage.getItem('user');
    const storedCompany = localStorage.getItem('company');
    const token = localStorage.getItem('token');
    
    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
      if (storedCompany) {
        setCompany(JSON.parse(storedCompany));
      }
      // Optionally verify token with backend
      verifyToken();
    } else {
      setLoading(false);
    }
  }, []);

  const verifyToken = async () => {
    const result = await authService.getCurrentUser();
    if (result.success) {
      const userData = result.data.user;
      setUser({
        id: userData.id,
        name: userData.name,
        email: userData.email,
        role: userData.role.toLowerCase(),
        companyId: userData.companyId,
        isActive: userData.isActive
      });
      if (userData.company) {
        setCompany(userData.company);
        localStorage.setItem('company', JSON.stringify(userData.company));
      }
    } else {
      // Token is invalid, clear storage
      logout();
    }
    setLoading(false);
  };

  const login = async (email, password) => {
    try {
      setLoading(true);
      
      const result = await authService.login(email, password);
      
      if (result.success) {
        const { token, user: userData, company: companyData } = result.data;
        
        // Store token
        localStorage.setItem('token', token);
        
        // Format user data to match frontend expectations
        const formattedUser = {
          id: userData.id,
          name: userData.name,
          email: userData.email,
          role: userData.role.toLowerCase(), // Convert ADMIN/MANAGER/EMPLOYEE to lowercase
          companyId: userData.companyId
        };
        
        // Store user and company data
        setUser(formattedUser);
        setCompany(companyData);
        localStorage.setItem('user', JSON.stringify(formattedUser));
        localStorage.setItem('company', JSON.stringify(companyData));
        
        return { success: true, user: formattedUser };
      }
      
      return { success: false, error: result.error };
    } catch (error) {
      return { success: false, error: error.message || 'Login failed' };
    } finally {
      setLoading(false);
    }
  };

  const signup = async (signupData) => {
    try {
      setLoading(true);
      
      const result = await authService.signup(signupData);
      
      if (result.success) {
        const { token, user: userData, company: companyData } = result.data;
        
        // Store token
        localStorage.setItem('token', token);
        
        // Format user data
        const formattedUser = {
          id: userData.id,
          name: userData.name,
          email: userData.email,
          role: userData.role.toLowerCase(),
          companyId: userData.companyId
        };
        
        // Store user and company data
        setUser(formattedUser);
        setCompany(companyData);
        localStorage.setItem('user', JSON.stringify(formattedUser));
        localStorage.setItem('company', JSON.stringify(companyData));
        
        return { success: true, user: formattedUser };
      }
      
      return { success: false, error: result.error };
    } catch (error) {
      return { success: false, error: error.message || 'Signup failed' };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setCompany(null);
    localStorage.removeItem('user');
    localStorage.removeItem('company');
    localStorage.removeItem('token');
  };

  const hasPermission = (permission) => {
    // Map role-based permissions
    const rolePermissions = {
      admin: ['view_all_expenses', 'manage_users', 'view_reports', 'approve_expenses', 'override_approval'],
      manager: ['view_team_expenses', 'approve_expenses', 'view_reports'],
      employee: ['create_expenses', 'view_own_expenses']
    };
    
    return rolePermissions[user?.role]?.includes(permission) || false;
  };

  const isRole = (role) => {
    return user?.role === role.toLowerCase();
  };

  const value = {
    user,
    company,
    login,
    signup,
    logout,
    loading,
    hasPermission,
    isRole,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;