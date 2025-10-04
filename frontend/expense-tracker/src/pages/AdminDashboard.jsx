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
} from '@mui/icons-material';
import { useAuth } from '../hooks/useAuth';
import UserManagement from '../components/admin/UserManagement';
import ApprovalRules from '../components/admin/ApprovalRules';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState(0);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const stats = [
    {
      title: 'Total Users',
      value: '150',
      icon: <People sx={{ fontSize: 40, color: '#1976d2' }} />,
      trend: '+5 this month'
    },
    {
      title: 'Total Expenses',
      value: '$45,230',
      icon: <Receipt sx={{ fontSize: 40, color: '#d32f2f' }} />,
      trend: '+12% this month'
    },
    {
      title: 'Pending Approvals',
      value: '23',
      icon: <CheckCircle sx={{ fontSize: 40, color: '#ed6c02' }} />,
      trend: '5 urgent'
    },
    {
      title: 'Reports Generated',
      value: '87',
      icon: <TrendingUp sx={{ fontSize: 40, color: '#2e7d32' }} />,
      trend: '15 this week'
    }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 0:
        return (
          <Box sx={{ p: 3 }}>
            <Typography variant="h4" fontWeight={600} sx={{ mb: 3 }}>
              Admin Dashboard
            </Typography>
            
            <Typography variant="h6" color="text.secondary" sx={{ mb: 4 }}>
              Welcome back, {user?.name}!
            </Typography>

            <Grid container spacing={3} sx={{ mb: 4 }}>
              {stats.map((stat, index) => (
                <Grid item xs={12} sm={6} md={3} key={index}>
                  <Card sx={{ borderRadius: 2 }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        {stat.icon}
                        <Box sx={{ ml: 2 }}>
                          <Typography variant="h5" component="div" fontWeight={600}>
                            {stat.value}
                          </Typography>
                          <Typography color="text.secondary">
                            {stat.title}
                          </Typography>
                        </Box>
                      </Box>
                      <Typography variant="body2" color="text.secondary">
                        {stat.trend}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card sx={{ borderRadius: 2 }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom fontWeight={600}>
                      Recent Activity
                    </Typography>
                    <Box>
                      <Typography variant="body2" sx={{ mb: 1 }}>
                        • New expense submitted by John Doe - $250
                      </Typography>
                      <Typography variant="body2" sx={{ mb: 1 }}>
                        • Manager approved expense for Jane Smith - $180
                      </Typography>
                      <Typography variant="body2" sx={{ mb: 1 }}>
                        • New user registered: Mike Johnson
                      </Typography>
                      <Typography variant="body2">
                        • Monthly report generated for Finance dept.
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Card sx={{ borderRadius: 2 }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom fontWeight={600}>
                      System Overview
                    </Typography>
                    <Box>
                      <Typography variant="body2" sx={{ mb: 1 }}>
                        • System uptime: 99.9%
                      </Typography>
                      <Typography variant="body2" sx={{ mb: 1 }}>
                        • Active approval rules: 15
                      </Typography>
                      <Typography variant="body2" sx={{ mb: 1 }}>
                        • Registered managers: 8
                      </Typography>
                      <Typography variant="body2">
                        • Total departments: 5
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Box>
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
    <Box sx={{ width: '100%', minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Top Navigation Bar */}
      <AppBar 
        position="static" 
        elevation={0}
        sx={{ 
          bgcolor: 'background.paper',
          borderBottom: 1,
          borderColor: 'divider'
        }}
      >
        <Toolbar>
          <Typography 
            variant="h6" 
            component="div" 
            sx={{ 
              flexGrow: 1, 
              color: 'text.primary',
              fontWeight: 600 
            }}
          >
            Expense Tracker Admin
          </Typography>
          <Typography 
            variant="body2" 
            sx={{ 
              color: 'text.secondary',
              mr: 2 
            }}
          >
            Welcome, {user?.name}
          </Typography>
        </Toolbar>
      </AppBar>

      {/* Tab Navigation */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
        <Tabs 
          value={activeTab} 
          onChange={handleTabChange} 
          sx={{ px: 2 }}
          indicatorColor="primary"
          textColor="primary"
        >
          <Tab 
            label="Dashboard" 
            sx={{ 
              textTransform: 'none',
              fontWeight: 500
            }} 
          />
          <Tab 
            label="User Management" 
            sx={{ 
              textTransform: 'none',
              fontWeight: 500
            }} 
          />
          <Tab 
            label="Approval Rules" 
            sx={{ 
              textTransform: 'none',
              fontWeight: 500
            }} 
          />
        </Tabs>
      </Box>

      {/* Tab Content */}
      {renderTabContent()}
    </Box>
  );
};

export default AdminDashboard;