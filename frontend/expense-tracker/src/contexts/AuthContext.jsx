import React, { createContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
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
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email, password, role = 'employee') => {
    try {
      setLoading(true);
      
      // Mock authentication - replace with actual API call
      const mockUser = mockUsers[role];
      if (mockUser) {
        setUser(mockUser);
        localStorage.setItem('user', JSON.stringify(mockUser));
        return { success: true };
      }
      
      throw new Error('Invalid credentials');
    } catch (error) {
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  const hasPermission = (permission) => {
    return user?.permissions?.includes(permission) || false;
  };

  const isRole = (role) => {
    return user?.role === role;
  };

  const value = {
    user,
    login,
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