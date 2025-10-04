import React from 'react';
import { 
  Grid, 
  Card, 
  CardContent, 
  Typography, 
  Box,
  Button,
  List,
  ListItem,
  ListItemText,
  Chip
} from '@mui/material';
import { 
  Group, 
  Receipt, 
  CheckCircle, 
  Schedule 
} from '@mui/icons-material';


const ManagerDashboard = () => {
  const stats = [
    {
      title: 'Team Members',
      value: '12',
      icon: <Group sx={{ fontSize: 40, color: '#1976d2' }} />,
      trend: 'Active employees'
    },
    {
      title: 'Team Expenses',
      value: '$8,450',
      icon: <Receipt sx={{ fontSize: 40, color: '#d32f2f' }} />,
      trend: 'This month'
    },
    {
      title: 'Pending Approvals',
      value: '7',
      icon: <Schedule sx={{ fontSize: 40, color: '#ed6c02' }} />,
      trend: 'Require action'
    },
    {
      title: 'Approved Today',
      value: '5',
      icon: <CheckCircle sx={{ fontSize: 40, color: '#2e7d32' }} />,
      trend: 'Total: $1,200'
    }
  ];

  const pendingApprovals = [
    { id: 1, employee: 'Alice Johnson', amount: '$350', category: 'Travel', date: '2024-10-03' },
    { id: 2, employee: 'Bob Smith', amount: '$125', category: 'Meals', date: '2024-10-03' },
    { id: 3, employee: 'Carol Davis', amount: '$75', category: 'Office Supplies', date: '2024-10-02' },
  ];

  return (
    <Layout>
      <Typography variant="h4" gutterBottom>
        Manager Dashboard
      </Typography>
      
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {stats.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  {stat.icon}
                  <Box sx={{ ml: 2 }}>
                    <Typography variant="h5" component="div">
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
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Pending Approvals
              </Typography>
              <List>
                {pendingApprovals.map((expense) => (
                  <ListItem key={expense.id} divider>
                    <ListItemText
                      primary={`${expense.employee} - ${expense.amount}`}
                      secondary={`${expense.category} • ${expense.date}`}
                    />
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button size="small" variant="contained" color="success">
                        Approve
                      </Button>
                      <Button size="small" variant="outlined" color="error">
                        Reject
                      </Button>
                    </Box>
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Team Performance
              </Typography>
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  Top Spenders This Month:
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2">Alice Johnson</Typography>
                    <Chip label="$1,250" size="small" color="warning" />
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2">Bob Smith</Typography>
                    <Chip label="$890" size="small" color="info" />
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2">Carol Davis</Typography>
                    <Chip label="$675" size="small" color="success" />
                  </Box>
                </Box>
              </Box>
              
              <Button variant="outlined" fullWidth>
                View Team Reports
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Layout>
  );
};

export default ManagerDashboard;