import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  Paper,
  CircularProgress,
  Avatar,
  Divider
} from '@mui/material';
import {
  Add as AddIcon,
  Receipt as ReceiptIcon,
  AttachMoney as MoneyIcon,
  Schedule as ScheduleIcon,
  Send as SendIcon,
  CheckCircle as CheckCircleIcon
} from '@mui/icons-material';
import { useAuth } from '../../hooks/useAuth';
import Modal from '../../components/Modal';
import ExpenseForm from './ExpenseForm';
import ExpenseTable from './ExpenseTable';
import StatusBadge from '../../components/StatusBadge';
import * as expenseService from '../../services/expenseService';

/**
 * EmployeeDashboard Component using Material-UI
 * 
 * Main dashboard for employees to manage their expenses
{{ ... }}
 * 
 * Features:
 * - View all submitted expenses
 * - Add new expenses
 * - Edit/delete draft expenses
 * - Dashboard statistics
 * - Responsive design with Material-UI
 */
const EmployeeDashboard = () => {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load expenses on component mount
  useEffect(() => {
    const loadExpenses = async () => {
      try {
        setLoading(true);
        const response = await expenseService.getMyExpenses();
        setExpenses(response.expenses || []);
      } catch (error) {
        console.error('Error loading expenses:', error);
        setExpenses([]);
      } finally {
        setLoading(false);
      }
    };

    loadExpenses();
  }, []);

  // Debug: Log expenses when they change
  useEffect(() => {
    console.log('Current expenses:', expenses);
  }, [expenses]);

  // Calculate dashboard statistics
  const stats = React.useMemo(() => {
    const totalExpenses = expenses.length;
    const totalAmount = expenses.reduce((sum, expense) => sum + parseFloat(expense.amount || 0), 0);
    const approvedCount = expenses.filter(e => e.status === 'APPROVED').length;
    const pendingCount = expenses.filter(e => e.status === 'SUBMITTED').length;
    const draftCount = expenses.filter(e => e.status === 'DRAFT').length;
    const rejectedCount = expenses.filter(e => e.status === 'REJECTED').length;

    return {
      totalExpenses,
      totalAmount,
      approvedCount,
      pendingCount,
      draftCount,
      rejectedCount
    };
  }, [expenses]);

  // Handle adding new expense
  const handleAddExpense = async (newExpense) => {
    try {
      console.log('Adding new expense:', newExpense);
      
      // Call API to create expense
      const response = await expenseService.createExpense(newExpense);
      
      // Add to state
      setExpenses(prev => [response.expense, ...prev]);
      
      // Close modal
      setIsAddModalOpen(false);
      
      console.log('Expense added successfully');
    } catch (error) {
      console.error('Error adding expense:', error);
      alert('Failed to add expense. Please try again.');
    }
  };

  // Handle editing expense
  const handleEditExpense = (expense) => {
    setEditingExpense(expense);
    setIsEditModalOpen(true);
  };

  // Handle updating expense
  const handleUpdateExpense = async (updatedExpense) => {
    try {
      console.log('Updating expense:', updatedExpense);
      
      // Call API to update expense
      const response = await expenseService.updateExpense(updatedExpense.id, updatedExpense);
      
      // Update in state
      setExpenses(prev => 
        prev.map(expense => 
          expense.id === updatedExpense.id ? response.expense : expense
        )
      );
      
      // Close modal and reset editing state
      setIsEditModalOpen(false);
      setEditingExpense(null);
      
      console.log('Expense updated successfully');
    } catch (error) {
      console.error('Error updating expense:', error);
      alert('Failed to update expense. Please try again.');
    }
  };

  // Handle deleting expense
  const handleDeleteExpense = async (expenseId) => {
    try {
      if (!window.confirm('Are you sure you want to delete this expense?')) {
        return;
      }
      
      console.log('Deleting expense:', expenseId);
      
      // Call API to delete expense
      await expenseService.deleteExpense(expenseId);
      
      // Remove from state
      setExpenses(prev => prev.filter(expense => expense.id !== expenseId));
      
      console.log('Expense deleted successfully');
    } catch (error) {
      console.error('Error deleting expense:', error);
      alert('Failed to delete expense. Please try again.');
    }
  };

  // Handle submitting expense for approval
  const handleSubmitExpense = async (expenseId) => {
    try {
      if (!window.confirm('Submit this expense for manager approval?')) {
        return;
      }
      
      console.log('Submitting expense for approval:', expenseId);
      
      // Call API to submit expense
      await expenseService.submitExpense(expenseId);
      
      // Reload expenses to get updated status
      const response = await expenseService.getMyExpenses();
      setExpenses(response.expenses || []);
      
      alert('Expense submitted for approval successfully!');
      console.log('Expense submitted successfully');
    } catch (error) {
      console.error('Error submitting expense:', error);
      alert(error.response?.data?.error || 'Failed to submit expense. Please try again.');
    }
  };

  // Handle modal close
  const handleCloseAddModal = () => {
    setIsAddModalOpen(false);
  };

  const handleCloseEditModal = () => {
    setIsEditModalOpen(false);
    setEditingExpense(null);
  };

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Stats card data
  const statsCards = [
    {
      title: 'Total Expenses',
      value: stats.totalExpenses,
      icon: ReceiptIcon,
      color: 'primary',
      bgColor: 'primary.light'
    },
    {
      title: 'Total Amount',
      value: formatCurrency(stats.totalAmount),
      icon: MoneyIcon,
      color: 'success',
      bgColor: 'success.light'
    },
    {
      title: 'Pending Approval',
      value: stats.pendingCount,
      icon: ScheduleIcon,
      color: 'warning',
      bgColor: 'warning.light'
    },
    {
      title: 'Approved',
      value: stats.approvedCount,
      icon: CheckCircleIcon,
      color: 'success',
      bgColor: 'success.light'
    }
  ];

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
            Loading your expenses...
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
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            py: 3 
          }}>
            <Box>
              <Typography variant="h4" component="h1" fontWeight="bold" gutterBottom>
                My Expenses
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Welcome back, {user?.name}! Manage your expense submissions here.
              </Typography>
            </Box>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setIsAddModalOpen(true)}
              size="large"
            >
              New Expense
            </Button>
          </Box>
        </Container>
      </Paper>

      {/* Main Content */}
      <Container maxWidth="xl" sx={{ py: 4 }}>
        {/* Stats Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {statsCards.map((stat, index) => {
            const IconComponent = stat.icon;
            return (
              <Grid item xs={12} sm={6} lg={3} key={index}>
                <Card elevation={2}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Avatar sx={{ 
                        bgcolor: stat.bgColor, 
                        color: stat.color + '.dark',
                        mr: 2 
                      }}>
                        <IconComponent />
                      </Avatar>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          {stat.title}
                        </Typography>
                        <Typography variant="h6" fontWeight="bold">
                          {stat.value}
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
              
            );
          })}
        </Grid>

        {/* Status Summary */}
        <Card elevation={2} sx={{ mb: 4 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Status Summary
            </Typography>
            <Divider sx={{ mb: 3 }} />
            <Grid container spacing={3}>
              <Grid item xs={6} md={3} sx={{ textAlign: 'center' }}>
                <StatusBadge status="Draft" />
                <Typography variant="h4" fontWeight="bold" sx={{ mt: 2 }}>
                  {stats.draftCount}
                </Typography>
              </Grid>
              <Grid item xs={6} md={3} sx={{ textAlign: 'center' }}>
                <StatusBadge status="Waiting Approval" />
                <Typography variant="h4" fontWeight="bold" sx={{ mt: 2 }}>
                  {stats.pendingCount}
                </Typography>
              </Grid>
              <Grid item xs={6} md={3} sx={{ textAlign: 'center' }}>
                <StatusBadge status="Approved" />
                <Typography variant="h4" fontWeight="bold" sx={{ mt: 2 }}>
                  {stats.approvedCount}
                </Typography>
              </Grid>
              <Grid item xs={6} md={3} sx={{ textAlign: 'center' }}>
                <StatusBadge status="Rejected" />
                <Typography variant="h4" fontWeight="bold" sx={{ mt: 2 }}>
                  {stats.rejectedCount}
                </Typography>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Expenses Table */}
        <Card elevation={2}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              All Expenses
            </Typography>
            <Divider sx={{ mb: 3 }} />
            <ExpenseTable
              expenses={expenses}
              onEditExpense={handleEditExpense}
              onDeleteExpense={handleDeleteExpense}
              onSubmitExpense={handleSubmitExpense}
            />
          </CardContent>
        </Card>
      </Container>

      {/* Add Expense Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={handleCloseAddModal}
        title="Add New Expense"
        size="lg"
      >
        <ExpenseForm
          onSubmit={handleAddExpense}
          onCancel={handleCloseAddModal}
        />
      </Modal>

      {/* Edit Expense Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={handleCloseEditModal}
        title="Edit Expense"
        size="lg"
      >
        <ExpenseForm
          onSubmit={handleUpdateExpense}
          onCancel={handleCloseEditModal}
          initialData={editingExpense}
          isEditMode={true}
        />
      </Modal>
    </Box>
  );
};

export default EmployeeDashboard;