// Mock data for the Admin Expense Approval System
// This will be replaced with Axios API calls later

export const mockUsers = [
  {
    id: 1,
    name: 'John Doe',
    email: 'john.doe@company.com',
    role: 'employee',
    manager: 'Sarah Wilson',
    managerId: 2,
    department: 'Engineering',
    status: 'active',
    createdAt: '2024-01-15'
  },
  {
    id: 2,
    name: 'Sarah Wilson',
    email: 'sarah.wilson@company.com',
    role: 'manager',
    manager: 'Mike Johnson',
    managerId: 3,
    department: 'Engineering',
    status: 'active',
    createdAt: '2023-12-01'
  },
  {
    id: 3,
    name: 'Mike Johnson',
    email: 'mike.johnson@company.com',
    role: 'admin',
    manager: null,
    managerId: null,
    department: 'Management',
    status: 'active',
    createdAt: '2023-11-15'
  },
  {
    id: 4,
    name: 'Emily Chen',
    email: 'emily.chen@company.com',
    role: 'employee',
    manager: 'Sarah Wilson',
    managerId: 2,
    department: 'Design',
    status: 'active',
    createdAt: '2024-02-20'
  },
  {
    id: 5,
    name: 'David Brown',
    email: 'david.brown@company.com',
    role: 'manager',
    manager: 'Mike Johnson',
    managerId: 3,
    department: 'Sales',
    status: 'active',
    createdAt: '2024-01-10'
  },
  {
    id: 6,
    name: 'Lisa Garcia',
    email: 'lisa.garcia@company.com',
    role: 'employee',
    manager: 'David Brown',
    managerId: 5,
    department: 'Sales',
    status: 'inactive',
    createdAt: '2024-03-05'
  }
];

export const mockApprovalRules = [
  {
    id: 1,
    ruleName: 'Small Expense Auto-Approval',
    manager: 'Sarah Wilson',
    managerId: 2,
    threshold: 100,
    approvalPercentage: 100,
    department: 'Engineering',
    isActive: true,
    createdAt: '2024-01-01',
    description: 'Auto-approve expenses under $100 for engineering team'
  },
  {
    id: 2,
    ruleName: 'Travel Expense Approval',
    manager: 'Mike Johnson',
    managerId: 3,
    threshold: 1000,
    approvalPercentage: 75,
    department: 'All',
    isActive: true,
    createdAt: '2024-01-15',
    description: 'Travel expenses require management approval'
  },
  {
    id: 3,
    ruleName: 'Equipment Purchase',
    manager: 'David Brown',
    managerId: 5,
    threshold: 500,
    approvalPercentage: 100,
    department: 'Sales',
    isActive: true,
    createdAt: '2024-02-01',
    description: 'Sales equipment purchases need manager approval'
  },
  {
    id: 4,
    ruleName: 'Conference Attendance',
    manager: 'Mike Johnson',
    managerId: 3,
    threshold: 2000,
    approvalPercentage: 100,
    department: 'All',
    isActive: false,
    createdAt: '2024-02-15',
    description: 'Conference expenses require admin approval'
  }
];

export const mockManagers = mockUsers.filter(user => 
  user.role === 'manager' || user.role === 'admin'
);

export const mockDepartments = [
  'Engineering',
  'Design', 
  'Sales',
  'Marketing',
  'Finance',
  'HR',
  'Management',
  'Operations'
];

export const mockRoles = [
  { value: 'employee', label: 'Employee' },
  { value: 'manager', label: 'Manager' },
  { value: 'admin', label: 'Admin' }
];

// API simulation functions
export const apiSimulation = {
  // Users API
  getUsers: () => {
    return new Promise((resolve) => {
      setTimeout(() => resolve(mockUsers), 500);
    });
  },
  
  addUser: (userData) => {
    return new Promise((resolve) => {
      const newUser = {
        ...userData,
        id: mockUsers.length + 1,
        status: 'active',
        createdAt: new Date().toISOString().split('T')[0]
      };
      mockUsers.push(newUser);
      setTimeout(() => resolve(newUser), 300);
    });
  },
  
  updateUserManager: (userId, managerId) => {
    return new Promise((resolve) => {
      const userIndex = mockUsers.findIndex(user => user.id === userId);
      const manager = mockUsers.find(user => user.id === managerId);
      
      if (userIndex !== -1 && manager) {
        mockUsers[userIndex].managerId = managerId;
        mockUsers[userIndex].manager = manager.name;
        setTimeout(() => resolve(mockUsers[userIndex]), 300);
      } else {
        setTimeout(() => resolve(null), 300);
      }
    });
  },
  
  // Approval Rules API
  getApprovalRules: () => {
    return new Promise((resolve) => {
      setTimeout(() => resolve(mockApprovalRules), 500);
    });
  },
  
  addApprovalRule: (ruleData) => {
    return new Promise((resolve) => {
      const newRule = {
        ...ruleData,
        id: mockApprovalRules.length + 1,
        isActive: true,
        createdAt: new Date().toISOString().split('T')[0]
      };
      mockApprovalRules.push(newRule);
      setTimeout(() => resolve(newRule), 300);
    });
  },
  
  updateApprovalRule: (ruleId, ruleData) => {
    return new Promise((resolve) => {
      const ruleIndex = mockApprovalRules.findIndex(rule => rule.id === ruleId);
      if (ruleIndex !== -1) {
        mockApprovalRules[ruleIndex] = { ...mockApprovalRules[ruleIndex], ...ruleData };
        setTimeout(() => resolve(mockApprovalRules[ruleIndex]), 300);
      } else {
        setTimeout(() => resolve(null), 300);
      }
    });
  },
  
  deleteApprovalRule: (ruleId) => {
    return new Promise((resolve) => {
      const ruleIndex = mockApprovalRules.findIndex(rule => rule.id === ruleId);
      if (ruleIndex !== -1) {
        const deletedRule = mockApprovalRules.splice(ruleIndex, 1)[0];
        setTimeout(() => resolve(deletedRule), 300);
      } else {
        setTimeout(() => resolve(null), 300);
      }
    });
  }
};

// Example of how to replace with Axios calls later:
/*
import axios from 'axios';

const API_BASE_URL = 'https://your-api-endpoint.com/api';

export const apiCalls = {
  getUsers: () => axios.get(`${API_BASE_URL}/users`),
  addUser: (userData) => axios.post(`${API_BASE_URL}/users`, userData),
  updateUserManager: (userId, managerId) => 
    axios.put(`${API_BASE_URL}/users/${userId}/manager`, { managerId }),
  
  getApprovalRules: () => axios.get(`${API_BASE_URL}/approval-rules`),
  addApprovalRule: (ruleData) => axios.post(`${API_BASE_URL}/approval-rules`, ruleData),
  updateApprovalRule: (ruleId, ruleData) => 
    axios.put(`${API_BASE_URL}/approval-rules/${ruleId}`, ruleData),
  deleteApprovalRule: (ruleId) => 
    axios.delete(`${API_BASE_URL}/approval-rules/${ruleId}`)
};
*/