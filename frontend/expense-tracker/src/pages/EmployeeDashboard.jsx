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
  Chip,
  LinearProgress
} from '@mui/material';
import { 
  Receipt, 
  Add, 
  CheckCircle, 
  Schedule,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Send as SendIcon,  // ADD THIS LINE
  Description as DescriptionIcon,
  KeyboardArrowUp as ArrowUpIcon,
  KeyboardArrowDown as ArrowDownIcon 
} from '@mui/icons-material';

const EmployeeDashboard = () => {
  const stats = [
    {
      title: 'This Month',
      value: '$1,250',
      icon: <Receipt sx={{ fontSize: 40, color: '#1976d2' }} />,
      trend: '8 expenses'
    },
    {
      title: 'Pending',
      value: '$350',
      icon: <Schedule sx={{ fontSize: 40, color: '#ed6c02' }} />,
      trend: '3 expenses'
    },
    {
      title: 'Approved',
      value: '$900',
      icon: <CheckCircle sx={{ fontSize: 40, color: '#2e7d32' }} />,
      trend: '5 expenses'
    },
    {
      title: 'Budget Used',
      value: '62%',
      icon: <Receipt sx={{ fontSize: 40, color: '#9c27b0' }} />,
      trend: '$2,000 limit'
    }
  ];

  const recentExpenses = [
    { id: 1, description: 'Lunch with client', amount: '$75', status: 'Approved', date: '2024-10-01' },
    { id: 2, description: 'Office supplies', amount: '$125', status: 'Pending', date: '2024-10-03' },
    { id: 3, description: 'Travel - Conference', amount: '$450', status: 'Approved', date: '2024-09-28' },
    { id: 4, description: 'Software subscription', amount: '$99', status: 'Pending', date: '2024-10-02' },
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'Approved': return 'success';
      case 'Pending': return 'warning';
      case 'Rejected': return 'error';
      default: return 'default';
    }
  };

  return (
    <Layout>
      <Typography variant="h4" gutterBottom>
        My Dashboard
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
                {stat.title === 'Budget Used' && (
                  <LinearProgress 
                    variant="determinate" 
                    value={62} 
                    sx={{ mt: 1 }}
                    color="warning"
                  />
                )}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent Expenses
              </Typography>
              <List>
                {recentExpenses.map((expense) => (
                  <ListItem key={expense.id} divider>
                    <ListItemText
                      primary={expense.description}
                      secondary={expense.date}
                    />
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Typography variant="h6">
                        {expense.amount}
                      </Typography>
                      <Chip 
                        label={expense.status} 
                        color={getStatusColor(expense.status)}
                        size="small"
                      />
                    </Box>
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Quick Actions
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Button 
                  variant="contained" 
                  fullWidth 
                  startIcon={<Add />}
                  size="large"
                >
                  New Expense
                </Button>
                <Button variant="outlined" fullWidth>
                  View All Expenses
                </Button>
                <Button variant="outlined" fullWidth>
                  Upload Receipts
                </Button>
              </Box>
            </CardContent>
          </Card>

          <Card sx={{ mt: 2 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Expense Categories
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2">Travel</Typography>
                  <Typography variant="body2">$450</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2">Meals</Typography>
                  <Typography variant="body2">$275</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2">Office</Typography>
                  <Typography variant="body2">$225</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2">Software</Typography>
                  <Typography variant="body2">$300</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Layout>
  );
};

export default EmployeeDashboard;