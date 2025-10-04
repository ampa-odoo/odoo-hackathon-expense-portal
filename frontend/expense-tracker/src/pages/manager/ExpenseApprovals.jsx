import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  CircularProgress,
  Paper,
  Grid,
  Avatar,
  Divider
} from '@mui/material';
import {
  CheckCircle as ApproveIcon,
  Cancel as RejectIcon,
  Visibility as ViewIcon,
  Receipt as ReceiptIcon,
  Person as PersonIcon,
  CalendarToday as CalendarIcon,
  AttachMoney as MoneyIcon
} from '@mui/icons-material';
import { useAuth } from '../../hooks/useAuth';
import * as approvalService from '../../services/approvalService';

// Dummy data for testing
const dummyApprovals = [
  {
    approvalId: '1',
    expense: {
      id: 'exp-001',
      description: 'Team Lunch - Client Meeting',
      category: 'Meals',
      amount: 2500,
      currency: 'INR',
      date: '2025-01-03',
      status: 'SUBMITTED',
      employee: {
        id: 'emp-001',
        name: 'Rajesh Kumar',
        email: 'rajesh@company.com',
        role: 'EMPLOYEE'
      }
    }
  },
  {
    approvalId: '2',
    expense: {
      id: 'exp-002',
      description: 'Office Supplies - Stationery',
      category: 'Office Supplies',
      amount: 1200,
      currency: 'INR',
      date: '2025-01-02',
      status: 'SUBMITTED',
      employee: {
        id: 'emp-002',
        name: 'Priya Sharma',
        email: 'priya@company.com',
        role: 'EMPLOYEE'
      }
    }
  },
  {
    approvalId: '3',
    expense: {
      id: 'exp-003',
      description: 'Uber Ride - Client Site Visit',
      category: 'Travel',
      amount: 450,
      currency: 'INR',
      date: '2025-01-04',
      status: 'SUBMITTED',
      employee: {
        id: 'emp-003',
        name: 'Amit Patel',
        email: 'amit@company.com',
        role: 'EMPLOYEE'
      }
    }
  },
  {
    approvalId: '4',
    expense: {
      id: 'exp-004',
      description: 'Software Subscription - Adobe',
      category: 'Software',
      amount: 5000,
      currency: 'INR',
      date: '2025-01-01',
      status: 'SUBMITTED',
      employee: {
        id: 'emp-004',
        name: 'Neha Singh',
        email: 'neha@company.com',
        role: 'EMPLOYEE'
      }
    }
  }
];

const ExpenseApprovals = () => {
  const { user } = useAuth();
  const [approvals, setApprovals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [action, setAction] = useState(''); // 'approve' or 'reject'
  const [comments, setComments] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [useDummyData, setUseDummyData] = useState(true); // Toggle for dummy data

  // Load pending approvals
  useEffect(() => {
    loadApprovals();
  }, []);

  const loadApprovals = async () => {
    try {
      setLoading(true);
      setError('');
      
      if (useDummyData) {
        // Use dummy data for demo
        await new Promise(resolve => setTimeout(resolve, 800)); // Simulate API delay
        setApprovals(dummyApprovals);
      } else {
        // Use real API
        const response = await approvalService.getMyPendingApprovals();
        setApprovals(response.approvals || []);
      }
    } catch (err) {
      console.error('Error loading approvals:', err);
      setError('Failed to load pending approvals');
      setApprovals([]);
    } finally {
      setLoading(false);
    }
  };

  // Handle approve/reject button click
  const handleActionClick = (expense, actionType) => {
    setSelectedExpense(expense);
    setAction(actionType);
    setComments('');
    setDialogOpen(true);
  };

  // Handle dialog close
  const handleDialogClose = () => {
    setDialogOpen(false);
    setSelectedExpense(null);
    setAction('');
    setComments('');
  };

  // Handle submit approval/rejection
  const handleSubmitAction = async () => {
    if (!selectedExpense) return;

    // Validation: Reject requires comments
    if (action === 'reject' && !comments.trim()) {
      alert('Please provide a reason for rejection');
      return;
    }

    setSubmitting(true);

    try {
      if (useDummyData) {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Remove from dummy data list
        setApprovals(prev => prev.filter(a => a.approvalId !== selectedExpense.approvalId));
        
        // Close dialog
        handleDialogClose();
        
        // Show success message
        alert(`✅ Expense ${action === 'approve' ? 'APPROVED' : 'REJECTED'} successfully!\n\nEmployee: ${selectedExpense.expense.employee.name}\nAmount: ${formatCurrency(selectedExpense.expense.amount)}\n${comments ? 'Comments: ' + comments : ''}`);
      } else {
        // Use real API
        if (action === 'approve') {
          await approvalService.approveExpense(selectedExpense.expense.id, comments);
        } else {
          await approvalService.rejectExpense(selectedExpense.expense.id, comments);
        }

        // Reload approvals
        await loadApprovals();

        // Close dialog
        handleDialogClose();

        // Show success message
        alert(`Expense ${action}d successfully!`);
      }
    } catch (err) {
      console.error(`Error ${action}ing expense:`, err);
      alert(err.response?.data?.error || `Failed to ${action} expense`);
    } finally {
      setSubmitting(false);
    }
  };

  // Format currency
  const formatCurrency = (amount, currency = 'INR') => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2
    }).format(amount);
  };

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <Box sx={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        bgcolor: 'grey.50'
      }}>
        <Box sx={{ textAlign: 'center' }}>
          <CircularProgress size={48} sx={{ mb: 2 }} />
          <Typography variant="body1" color="text.secondary">
            Loading pending approvals...
          </Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'grey.50' }}>
      {/* Header */}
      <Paper elevation={1} sx={{ borderRadius: 0 }}>
        <Container maxWidth="xl">
          <Box sx={{ py: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box>
              <Typography variant="h4" component="h1" fontWeight="bold" gutterBottom>
                Expense Approvals
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Review and approve expense submissions from your team
              </Typography>
            </Box>
            <Box>
              <Chip 
                label={useDummyData ? "DEMO MODE" : "LIVE DATA"} 
                color={useDummyData ? "warning" : "success"}
                variant="outlined"
                onClick={() => {
                  setUseDummyData(!useDummyData);
                  loadApprovals();
                }}
                sx={{ cursor: 'pointer', fontWeight: 'bold' }}
              />
            </Box>
          </Box>
        </Container>
      </Paper>

      {/* Main Content */}
      <Container maxWidth="xl" sx={{ py: 4 }}>
        {/* Summary Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={4}>
            <Card elevation={2}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Avatar sx={{ bgcolor: 'warning.light', mr: 2 }}>
                    <ReceiptIcon color="warning" />
                  </Avatar>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Pending Approvals
                    </Typography>
                    <Typography variant="h5" fontWeight="bold">
                      {approvals.length}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={4}>
            <Card elevation={2}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Avatar sx={{ bgcolor: 'info.light', mr: 2 }}>
                    <MoneyIcon color="info" />
                  </Avatar>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Total Amount
                    </Typography>
                    <Typography variant="h5" fontWeight="bold">
                      {formatCurrency(
                        approvals.reduce((sum, a) => sum + parseFloat(a.expense.amount), 0)
                      )}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={4}>
            <Card elevation={2}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Avatar sx={{ bgcolor: 'success.light', mr: 2 }}>
                    <PersonIcon color="success" />
                  </Avatar>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Unique Employees
                    </Typography>
                    <Typography variant="h5" fontWeight="bold">
                      {new Set(approvals.map(a => a.expense.employee.id)).size}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Error Alert */}
        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {/* Approvals Table */}
        <Card elevation={2}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Pending Expense Approvals
            </Typography>
            <Divider sx={{ mb: 2 }} />

            {approvals.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 6 }}>
                <ReceiptIcon sx={{ fontSize: 64, color: 'grey.300', mb: 2 }} />
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  No Pending Approvals
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  You're all caught up! There are no expenses waiting for your approval.
                </Typography>
              </Box>
            ) : (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell><strong>Employee</strong></TableCell>
                      <TableCell><strong>Description</strong></TableCell>
                      <TableCell><strong>Category</strong></TableCell>
                      <TableCell><strong>Amount</strong></TableCell>
                      <TableCell><strong>Date</strong></TableCell>
                      <TableCell><strong>Status</strong></TableCell>
                      <TableCell align="right"><strong>Actions</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {approvals.map((approval) => (
                      <TableRow key={approval.approvalId} hover>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <Avatar sx={{ width: 32, height: 32, mr: 1, bgcolor: 'primary.main' }}>
                              {approval.expense.employee.name.charAt(0)}
                            </Avatar>
                            <Box>
                              <Typography variant="body2" fontWeight="medium">
                                {approval.expense.employee.name}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {approval.expense.employee.role}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {approval.expense.description}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip 
                            label={approval.expense.category} 
                            size="small" 
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" fontWeight="bold" color="primary">
                            {formatCurrency(approval.expense.amount, approval.expense.currency)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            {formatDate(approval.expense.date)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip 
                            label={approval.expense.status} 
                            color="warning"
                            size="small"
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                            <IconButton
                              size="small"
                              color="success"
                              onClick={() => handleActionClick(approval, 'approve')}
                              title="Approve"
                            >
                              <ApproveIcon />
                            </IconButton>
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleActionClick(approval, 'reject')}
                              title="Reject"
                            >
                              <RejectIcon />
                            </IconButton>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </CardContent>
        </Card>
      </Container>

      {/* Approval/Rejection Dialog */}
      <Dialog 
        open={dialogOpen} 
        onClose={handleDialogClose}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {action === 'approve' ? 'Approve Expense' : 'Reject Expense'}
        </DialogTitle>
        <DialogContent>
          {selectedExpense && (
            <Box sx={{ mt: 2 }}>
              <Alert severity={action === 'approve' ? 'success' : 'error'} sx={{ mb: 3 }}>
                You are about to {action} this expense
              </Alert>

              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Employee
                </Typography>
                <Typography variant="body1" fontWeight="medium">
                  {selectedExpense.expense.employee.name}
                </Typography>
              </Box>

              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Description
                </Typography>
                <Typography variant="body1">
                  {selectedExpense.expense.description}
                </Typography>
              </Box>

              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" color="text.secondary">
                  Amount
                </Typography>
                <Typography variant="body1" fontWeight="bold" color="primary">
                  {formatCurrency(selectedExpense.expense.amount, selectedExpense.expense.currency)}
                </Typography>
              </Box>

              <Divider sx={{ my: 2 }} />

              <TextField
                fullWidth
                multiline
                rows={4}
                label={action === 'reject' ? 'Reason for Rejection *' : 'Comments (Optional)'}
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder={
                  action === 'reject' 
                    ? 'Please provide a reason for rejecting this expense...'
                    : 'Add any comments or notes...'
                }
                required={action === 'reject'}
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDialogClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmitAction}
            variant="contained"
            color={action === 'approve' ? 'success' : 'error'}
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={16} /> : null}
          >
            {submitting ? 'Processing...' : action === 'approve' ? 'Approve' : 'Reject'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ExpenseApprovals;
