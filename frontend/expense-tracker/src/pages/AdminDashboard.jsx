import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Tabs,
  Tab,
  AppBar,
  Toolbar
} from '@mui/material';
import { 
  People,
  Receipt, 
  TrendingUp, 
  CheckCircle 
  People,
  Receipt,
  TrendingUp,
  CheckCircle,
} from '@mui/icons-material';
import { useAuth } from '../hooks/useAuth';
import UserManagement from '../components/admin/UserManagement';
import ApprovalRules from '../components/admin/ApprovalRules';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState(0);

  const handleTabChange = (newValue) => {
    setActiveTab(newValue);
  };

  const stats = [
    {
      title: 'Total Users',
      value: '150',
      icon: <People className="text-blue-500 w-10 h-10" />,
      trend: '+5 this month',
      color: 'bg-blue-100'
    },
    {
      title: 'Total Expenses',
      value: '$45,230',
      icon: <Receipt className="text-red-500 w-10 h-10" />,
      trend: '+12% this month',
      color: 'bg-red-100'
    },
    {
      title: 'Pending Approvals',
      value: '23',
      icon: <CheckCircle className="text-orange-500 w-10 h-10" />,
      trend: '5 urgent',
      color: 'bg-orange-100'
    },
    {
      title: 'Reports Generated',
      value: '87',
      icon: <TrendingUp className="text-green-500 w-10 h-10" />,
      trend: '15 this week',
      color: 'bg-green-100'
    }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 0:
        return (
          <div className="p-6 animate-fade-in">
            <h1 className="text-2xl font-bold text-gray-800 mb-4">
              Admin Dashboard
            </h1>
            <p className="text-gray-600 mb-6">
              Welcome back, {user?.name}!
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {stats.map((stat, index) => (
                <div
                  key={index}
                  className={`p-6 rounded-xl shadow-sm ${stat.color} hover:shadow-md transition-all duration-300 transform hover:-translate-y-1`}
                >
                  <div className="flex items-center mb-4">
                    {stat.icon}
                    <div className="ml-4">
                      <h3 className="text-xl font-semibold text-gray-800">
                        {stat.value}
                      </h3>
                      <p className="text-gray-600">{stat.title}</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-500">{stat.trend}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition-all duration-300">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">
                  Recent Activity
                </h2>
                <div className="space-y-3">
                  <p className="text-gray-600">• New expense submitted by John Doe - $250</p>
                  <p className="text-gray-600">• Manager approved expense for Jane Smith - $180</p>
                  <p className="text-gray-600">• New user registered: Mike Johnson</p>
                  <p className="text-gray-600">• Monthly report generated for Finance dept.</p>
                </div>
              </div>
              
              <div className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition-all duration-300">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">
                  System Overview
                </h2>
                <div className="space-y-3">
                  <p className="text-gray-600">• System uptime: 99.9%</p>
                  <p className="text-gray-600">• Active approval rules: 15</p>
                  <p className="text-gray-600">• Registered managers: 8</p>
                  <p className="text-gray-600">• Total departments: 5</p>
                </div>
              </div>
            </div>
          </div>
        );
      case 1:
        return <UserManagement />;
      case 2:
        return <ApprovalRules />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation Bar */}
      <div className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-800">
            Expense Tracker Admin
          </h1>
          <p className="text-gray-600">
            Welcome, {user?.name}
          </p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            {['Dashboard', 'User Management', 'Approval Rules'].map((label, index) => (
              <button
                key={index}
                onClick={() => handleTabChange(index)}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                  activeTab === index
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {renderTabContent()}
      </div>
    </div>
  );
};

export default AdminDashboard;