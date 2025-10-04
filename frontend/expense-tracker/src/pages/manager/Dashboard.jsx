import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  LinearProgress
} from '@mui/material';
import {
  Group as GroupIcon,
  Assignment as AssignmentIcon,
  EventBusy as EventBusyIcon,
  Schedule as ScheduleIcon,
  TrendingUp as TrendingUpIcon,
  CheckCircle as CheckCircleIcon
} from '@mui/icons-material';

// Import reusable components
import StatCard from '../../components/manager/StatCard';
import ChartCard from '../../components/manager/ChartCard';
import ActivityFeed from '../../components/manager/ActivityFeed';

// Import mock data
import { mockEmployees, getEmployeeStats } from '../../data/mockEmployees';
import { mockProjects, getProjectStats, getUpcomingDeadlines } from '../../data/mockProjects';
import { getTaskStats, getUpcomingTaskDeadlines } from '../../data/mockTasks';
import { getLeaveStats, getPendingLeaveRequests } from '../../data/mockLeaves';
import { getRecentActivities } from '../../data/mockActivities';

/**
 * ManagerDashboard Component
 * 
 * Main dashboard for managers showing overview of employees, projects,
 * tasks, leave requests, and recent activities with charts and metrics.
 */
const ManagerDashboard = () => {
  const [loading, setLoading] = useState(true);

  // Load dashboard data
  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true);
        
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Data is already loaded from mock files
        console.log('Dashboard data loaded successfully');
      } catch (error) {
        console.error('Error loading dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  // Calculate statistics
  const employeeStats = getEmployeeStats();
  const projectStats = getProjectStats();
  const taskStats = getTaskStats();
  const leaveStats = getLeaveStats();
  const recentActivities = getRecentActivities(8);
  const upcomingDeadlines = getUpcomingDeadlines();
  const pendingLeaves = getPendingLeaveRequests();
  const upcomingTasks = getUpcomingTaskDeadlines();

  // Chart data
  const projectProgressData = mockProjects.map(project => ({
    name: project.name.length > 15 ? project.name.substring(0, 15) + '...' : project.name,
    progress: project.progress,
    budget: project.spentBudget / 1000 // in thousands
  }));

  const teamWorkloadData = mockEmployees.map(employee => ({
    name: employee.name.split(' ')[0], // First name only
    workload: employee.workload,
    tasks: employee.tasksInProgress + employee.tasksPending
  }));

  const taskStatusData = [
    { name: 'To Do', value: taskStats.toDo, color: '#f44336' },
    { name: 'In Progress', value: taskStats.inProgress, color: '#ff9800' },
    { name: 'Completed', value: taskStats.completed, color: '#4caf50' }
  ];

  if (loading) {
    return (
      <Box sx={{ minHeight: '100vh', bgcolor: 'grey.50' }}>
        <Container maxWidth="xl" sx={{ py: 4 }}>
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h5" gutterBottom>
              Loading Dashboard...
            </Typography>
            <LinearProgress sx={{ maxWidth: 400, mx: 'auto', mt: 2 }} />
          </Box>
        </Container>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'grey.50' }}>
      <Container maxWidth="xl" sx={{ py: 4 }}>
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" component="h1" fontWeight="bold" gutterBottom>
            Manager Dashboard
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Overview of your team, projects, and pending tasks
          </Typography>
        </Box>

        {/* Key Metrics Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} lg={3}>
            <StatCard
              title="Total Employees"
              value={employeeStats.total}
              subtitle={`${employeeStats.active} active, ${employeeStats.onLeave} on leave`}
              icon={GroupIcon}
              color="primary"
              trend={{
                value: 8,
                direction: 'up',
                label: '+8% this month'
              }}
            />
          </Grid>
          
          <Grid item xs={12} sm={6} lg={3}>
            <StatCard
              title="Active Projects"
              value={projectStats.inProgress}
              subtitle={`${projectStats.avgProgress}% avg progress`}
              icon={AssignmentIcon}
              color="info"
              trend={{
                value: 12,
                direction: 'up',
                label: '+12% completion'
              }}
            />
          </Grid>
          
          <Grid item xs={12} sm={6} lg={3}>
            <StatCard
              title="Pending Leaves"
              value={pendingLeaves.length}
              subtitle={`${leaveStats.approved} approved this month`}
              icon={EventBusyIcon}
              color="warning"
            />
          </Grid>
          
          <Grid item xs={12} sm={6} lg={3}>
            <StatCard
              title="Upcoming Deadlines"
              value={upcomingDeadlines.length}
              subtitle={`${upcomingTasks.length} tasks due soon`}
              icon={ScheduleIcon}
              color="error"
            />
          </Grid>
        </Grid>

        {/* Charts Row */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} lg={8}>
            <ChartCard
              title="Project Progress & Budget"
              data={projectProgressData}
              type="bar"
              dataKey="progress"
              xAxisKey="name"
              height={350}
            />
          </Grid>
          
          <Grid item xs={12} lg={4}>
            <ChartCard
              title="Task Distribution"
              data={taskStatusData}
              type="pie"
              dataKey="value"
              xAxisKey="name"
              height={350}
              showGrid={false}
            />
          </Grid>
        </Grid>

        {/* Team Workload & Activities */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} lg={6}>
            <ChartCard
              title="Team Workload"
              data={teamWorkloadData}
              type="area"
              dataKey="workload"
              xAxisKey="name"
              height={300}
            />
          </Grid>
          
          <Grid item xs={12} lg={6}>
            <ActivityFeed
              activities={recentActivities}
              title="Recent Activities"
              maxItems={6}
            />
          </Grid>
        </Grid>

        {/* Quick Actions & Upcoming Items */}
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card elevation={2}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Upcoming Deadlines
                </Typography>
                {upcomingDeadlines.length === 0 ? (
                  <Box sx={{ textAlign: 'center', py: 4 }}>
                    <CheckCircleIcon sx={{ fontSize: 48, color: 'success.main', mb: 1 }} />
                    <Typography variant="body2" color="text.secondary">
                      No upcoming deadlines
                    </Typography>
                  </Box>
                ) : (
                  <Box sx={{ space: 2 }}>
                    {upcomingDeadlines.slice(0, 3).map((project) => (
                      <Box key={project.id} sx={{ mb: 2, p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                        <Typography variant="body2" fontWeight="medium">
                          {project.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Due: {new Date(project.endDate).toLocaleDateString()}
                        </Typography>
                        <LinearProgress 
                          variant="determinate" 
                          value={project.progress} 
                          sx={{ mt: 1 }}
                        />
                      </Box>
                    ))}
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={6}>
            <Card elevation={2}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Pending Approvals
                </Typography>
                {pendingLeaves.length === 0 ? (
                  <Box sx={{ textAlign: 'center', py: 4 }}>
                    <CheckCircleIcon sx={{ fontSize: 48, color: 'success.main', mb: 1 }} />
                    <Typography variant="body2" color="text.secondary">
                      No pending approvals
                    </Typography>
                  </Box>
                ) : (
                  <Box sx={{ space: 2 }}>
                    {pendingLeaves.slice(0, 3).map((leave) => (
                      <Box key={leave.id} sx={{ mb: 2, p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                        <Typography variant="body2" fontWeight="medium">
                          {leave.employeeName} - {leave.leaveType}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                        </Typography>
                        <Box sx={{ mt: 1, display: 'flex', gap: 1 }}>
                          <Button size="small" variant="contained" color="success">
                            Approve
                          </Button>
                          <Button size="small" variant="outlined" color="error">
                            Reject
                          </Button>
                        </Box>
                      </Box>
                    ))}
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default ManagerDashboard;