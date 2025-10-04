import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Avatar,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  LinearProgress,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Work as WorkIcon,
  CalendarToday as CalendarIcon,
  Assignment as AssignmentIcon,
  Close as CloseIcon,
  Edit as EditIcon,
  Visibility as ViewIcon
} from '@mui/icons-material';

// Import reusable components
import DataTable from '../../components/manager/DataTable';
import StatCard from '../../components/manager/StatCard';

// Import mock data
import { mockEmployees, getEmployeeStats, getEmployeesByStatus } from '../../data/mockEmployees';
import { getTasksByEmployee } from '../../data/mockTasks';
import { getProjectById } from '../../data/mockProjects';

/**
 * EmployeeManagement Component
 * 
 * Manage employees with search, filter, and detailed profile views.
 * Includes employee performance metrics and task assignments.
 */
const EmployeeManagement = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  // Load employees data
  useEffect(() => {
    const loadEmployees = async () => {
      try {
        setLoading(true);
        await new Promise(resolve => setTimeout(resolve, 500));
        setEmployees(mockEmployees);
      } catch (error) {
        console.error('Error loading employees:', error);
      } finally {
        setLoading(false);
      }
    };

    loadEmployees();
  }, []);

  // Employee statistics
  const employeeStats = getEmployeeStats();
  const activeEmployees = getEmployeesByStatus('Active');
  const onLeaveEmployees = getEmployeesByStatus('On Leave');

  // Handle employee profile view
  const handleViewProfile = (employee) => {
    setSelectedEmployee(employee);
    setProfileModalOpen(true);
  };

  const handleCloseProfile = () => {
    setProfileModalOpen(false);
    setSelectedEmployee(null);
  };

  // Status chip color mapping
  const getStatusColor = (status) => {
    const colors = {
      'Active': 'success',
      'On Leave': 'warning',
      'Inactive': 'error'
    };
    return colors[status] || 'default';
  };

  // Performance color mapping
  const getPerformanceColor = (score) => {
    if (score >= 90) return 'success';
    if (score >= 80) return 'info';
    if (score >= 70) return 'warning';
    return 'error';
  };

  // Table column configuration
  const columns = [
    {
      field: 'avatar',
      header: '',
      minWidth: 60,
      sortable: false,
      render: (value, row) => (
        <Avatar src={row.avatar} alt={row.name}>
          {row.name.charAt(0)}
        </Avatar>
      )
    },
    {
      field: 'name',
      header: 'Employee Name',
      minWidth: 180
    },
    {
      field: 'role',
      header: 'Role',
      minWidth: 150
    },
    {
      field: 'currentTask',
      header: 'Current Task',
      minWidth: 200,
      render: (value, row) => (
        <Box>
          <Typography variant="body2" fontWeight="medium">
            {value}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {row.projectName}
          </Typography>
        </Box>
      )
    },
    {
      field: 'status',
      header: 'Status',
      minWidth: 120,
      render: (value) => (
        <Chip
          label={value}
          color={getStatusColor(value)}
          size="small"
        />
      )
    },
    {
      field: 'workload',
      header: 'Workload',
      minWidth: 100,
      render: (value) => (
        <Box sx={{ minWidth: 60 }}>
          <Typography variant="body2" align="center">
            {value}%
          </Typography>
          <LinearProgress
            variant="determinate"
            value={value}
            color={value > 90 ? 'error' : value > 75 ? 'warning' : 'success'}
            sx={{ mt: 0.5 }}
          />
        </Box>
      )
    },
    {
      field: 'actions',
      header: 'Actions',
      minWidth: 120,
      sortable: false,
      render: (value, row) => (
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Tooltip title="View Profile">
            <IconButton
              size="small"
              onClick={() => handleViewProfile(row)}
              color="primary"
            >
              <ViewIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Edit Employee">
            <IconButton size="small" color="secondary">
              <EditIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      )
    }
  ];

  // Employee Profile Modal Component
  const EmployeeProfileModal = () => {
    if (!selectedEmployee) return null;

  // const employeeTasks = getTasksByEmployee(selectedEmployee.id); // Future use for task details
    const currentProject = getProjectById(selectedEmployee.projectId);
    const performance = selectedEmployee.performance;
    const avgPerformance = Math.round(
      (performance.productivity + performance.quality + performance.collaboration + performance.punctuality) / 4
    );

    return (
      <Dialog
        open={profileModalOpen}
        onClose={handleCloseProfile}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">Employee Profile</Typography>
          <IconButton onClick={handleCloseProfile}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        
        <DialogContent>
          <Grid container spacing={3}>
            {/* Basic Information */}
            <Grid item xs={12} md={4}>
              <Card variant="outlined">
                <CardContent sx={{ textAlign: 'center' }}>
                  <Avatar
                    src={selectedEmployee.avatar}
                    alt={selectedEmployee.name}
                    sx={{ width: 80, height: 80, mx: 'auto', mb: 2 }}
                  >
                    {selectedEmployee.name.charAt(0)}
                  </Avatar>
                  <Typography variant="h6" gutterBottom>
                    {selectedEmployee.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    {selectedEmployee.role}
                  </Typography>
                  <Chip
                    label={selectedEmployee.status}
                    color={getStatusColor(selectedEmployee.status)}
                    size="small"
                  />
                </CardContent>
              </Card>
            </Grid>

            {/* Contact & Details */}
            <Grid item xs={12} md={8}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Contact Information
                  </Typography>
                  <List dense>
                    <ListItem>
                      <ListItemIcon>
                        <EmailIcon color="primary" />
                      </ListItemIcon>
                      <ListItemText primary={selectedEmployee.email} />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        <PhoneIcon color="primary" />
                      </ListItemIcon>
                      <ListItemText primary={selectedEmployee.phone} />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        <WorkIcon color="primary" />
                      </ListItemIcon>
                      <ListItemText primary={selectedEmployee.department} />
                    </ListItem>
                    <ListItem>
                      <ListItemIcon>
                        <CalendarIcon color="primary" />
                      </ListItemIcon>
                      <ListItemText 
                        primary={`Joined: ${new Date(selectedEmployee.joinDate).toLocaleDateString()}`} 
                      />
                    </ListItem>
                  </List>
                </CardContent>
              </Card>
            </Grid>

            {/* Performance Metrics */}
            <Grid item xs={12}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Performance Metrics
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={6} sm={3}>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="h4" color={getPerformanceColor(performance.productivity)}>
                          {performance.productivity}%
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Productivity
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={6} sm={3}>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="h4" color={getPerformanceColor(performance.quality)}>
                          {performance.quality}%
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Quality
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={6} sm={3}>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="h4" color={getPerformanceColor(performance.collaboration)}>
                          {performance.collaboration}%
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Collaboration
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={6} sm={3}>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="h4" color={getPerformanceColor(avgPerformance)}>
                          {avgPerformance}%
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Overall
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>

            {/* Current Project & Tasks */}
            <Grid item xs={12} md={6}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Current Project
                  </Typography>
                  {currentProject ? (
                    <Box>
                      <Typography variant="body1" fontWeight="medium">
                        {currentProject.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Progress: {currentProject.progress}%
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={currentProject.progress}
                        sx={{ mb: 1 }}
                      />
                      <Typography variant="body2">
                        Current Task: {selectedEmployee.currentTask}
                      </Typography>
                    </Box>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      No active project
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>

            {/* Task Summary */}
            <Grid item xs={12} md={6}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Task Summary
                  </Typography>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">Completed:</Typography>
                    <Typography variant="body2" fontWeight="medium">
                      {selectedEmployee.tasksCompleted}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">In Progress:</Typography>
                    <Typography variant="body2" fontWeight="medium">
                      {selectedEmployee.tasksInProgress}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">Pending:</Typography>
                    <Typography variant="body2" fontWeight="medium">
                      {selectedEmployee.tasksPending}
                    </Typography>
                  </Box>
                  <Divider sx={{ my: 1 }} />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2">Current Workload:</Typography>
                    <Typography variant="body2" fontWeight="medium">
                      {selectedEmployee.workload}%
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            {/* Skills */}
            <Grid item xs={12}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Skills
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {selectedEmployee.skills.map((skill, index) => (
                      <Chip
                        key={index}
                        label={skill}
                        variant="outlined"
                        size="small"
                        color="primary"
                      />
                    ))}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </DialogContent>
        
        <DialogActions>
          <Button onClick={handleCloseProfile}>Close</Button>
          <Button variant="contained" startIcon={<AssignmentIcon />}>
            Assign Task
          </Button>
        </DialogActions>
      </Dialog>
    );
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'grey.50' }}>
      <Container maxWidth="xl" sx={{ py: 4 }}>
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h1" fontWeight="bold" gutterBottom>
            Employee Management
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage your team members and track their performance
          </Typography>
        </Box>

        {/* Statistics Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Total Employees"
              value={employeeStats.total}
              icon={PersonIcon}
              color="primary"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Active Employees"
              value={activeEmployees.length}
              icon={PersonIcon}
              color="success"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="On Leave"
              value={onLeaveEmployees.length}
              icon={PersonIcon}
              color="warning"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Avg Performance"
              value={`${employeeStats.avgProductivity}%`}
              icon={PersonIcon}
              color="info"
            />
          </Grid>
        </Grid>

        {/* Employee Table */}
        <Card elevation={2}>
          <DataTable
            data={employees}
            columns={columns}
            title="Employee List"
            loading={loading}
            enableSearch={true}
            enablePagination={true}
            searchPlaceholder="Search employees..."
            emptyMessage="No employees found"
          />
        </Card>

        {/* Employee Profile Modal */}
        <EmployeeProfileModal />
      </Container>
    </Box>
  );
};

export default EmployeeManagement;