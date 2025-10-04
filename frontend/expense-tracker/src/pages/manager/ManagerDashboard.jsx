import React, { useState, useEffect } from 'react';
import {
  Typography,
  Grid,
  Button,
  TextField,
  MenuItem,
  InputAdornment,
  Avatar,
  TableContainer,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TablePagination,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  IconButton,
  Checkbox,
  Badge,
  LinearProgress,
} from '@mui/material';
import {
  Search as SearchIcon,
  CheckCircle as ApproveIcon,
  Cancel as RejectIcon,
  Visibility as ViewIcon,
  AttachMoney as MoneyIcon,
  Schedule as ClockIcon,
  Person as PersonIcon,
  TrendingUp as TrendingUpIcon,
  Receipt as ReceiptIcon,
  Approval as ApprovalIcon,
} from '@mui/icons-material';
import { useExpense } from '../../hooks/useExpense';
import { formatCurrency } from '../../utils/currencyUtils';
import NotificationToast from '../../components/NotificationToast';
import ExpenseLayout from '../../components/ExpenseLayout';

// Status color mapping
const getStatusColor = (status) => {
  const colors = {
    Approved: 'bg-green-100 text-green-800',
    'Waiting Approval': 'bg-yellow-100 text-yellow-800',
    Rejected: 'bg-red-100 text-red-800',
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
};

// Priority calculation based on amount
const getPriority = (amount) => {
  if (amount > 82500) return { level: 'High', color: 'bg-red-100 text-red-800' };
  if (amount > 41250) return { level: 'Medium', color: 'bg-yellow-100 text-yellow-800' };
  return { level: 'Low', color: 'bg-green-100 text-green-800' };
};

/**
 * ManagerDashboard Component
 * Main dashboard for managers to review and approve employee expenses
 */
const ManagerDashboard = () => {
  const {
    expenses,
    loading,
    notification,
    approveExpense,
    rejectExpense,
    addComment,
    showNotification,
  } = useExpense();

  // Local state
  const [pendingExpenses, setPendingExpenses] = useState([]);
  const [filteredExpenses, setFilteredExpenses] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [employeeFilter, setEmployeeFilter] = useState('all');
  const [amountFilter, setAmountFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedExpenses, setSelectedExpenses] = useState([]);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [commentDialogOpen, setCommentDialogOpen] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [actionType, setActionType] = useState('');

  // Mock current manager (in real app, get from auth context)
  const currentManager = { id: 2, name: 'Manager Smith', role: 'Manager' };

  // Load pending expenses
  useEffect(() => {
    if (expenses.length > 0) {
      const pending = expenses.filter(
        (expense) =>
          expense.status === 'Waiting Approval' &&
          expense.approvers?.some(
            (approver) => approver.name === currentManager.name && approver.status === 'Pending'
          )
      );
      setPendingExpenses(pending);
      setFilteredExpenses(pending);
    }
  }, [expenses, currentManager.name]);

  // Filter and search expenses
  useEffect(() => {
    let filtered = [...pendingExpenses];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter((expense) =>
        expense.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        expense.employee.toLowerCase().includes(searchTerm.toLowerCase()) ||
        expense.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Employee filter
    if (employeeFilter !== 'all') {
      filtered = filtered.filter((expense) => expense.employee === employeeFilter);
    }

    // Amount filter
    if (amountFilter !== 'all') {
      const [min, max] = amountFilter.split('-').map(Number);
      filtered = filtered.filter((expense) => {
        const amount = expense.convertedAmount || expense.amount;
        return max ? amount >= min && amount <= max : amount >= min;
      });
    }

    // Category filter
    if (categoryFilter !== 'all') {
      filtered = filtered.filter((expense) => expense.category === categoryFilter);
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return new Date(b.date) - new Date(a.date);
        case 'amount':
          return (b.convertedAmount || b.amount) - (a.convertedAmount || a.amount);
        case 'employee':
          return a.employee.localeCompare(b.employee);
        case 'priority': {
          const aPriority = getPriority(a.convertedAmount || a.amount);
          const bPriority = getPriority(b.convertedAmount || b.amount);
          const priorityOrder = { High: 3, Medium: 2, Low: 1 };
          return priorityOrder[bPriority.level] - priorityOrder[aPriority.level];
        }
        default:
          return 0;
      }
    });

    setFilteredExpenses(filtered);
    setPage(0);
  }, [pendingExpenses, searchTerm, employeeFilter, amountFilter, categoryFilter, sortBy]);

  // Calculate statistics
  const stats = {
    totalPending: pendingExpenses.length,
    totalAmount: pendingExpenses.reduce((sum, e) => sum + (e.convertedAmount || e.amount), 0),
    highPriority: pendingExpenses.filter(
      (e) => getPriority(e.convertedAmount || e.amount).level === 'High'
    ).length,
    avgAmount:
      pendingExpenses.length > 0
        ? pendingExpenses.reduce((sum, e) => sum + (e.convertedAmount || e.amount), 0) /
          pendingExpenses.length
        : 0,
  };

  // Event handlers
  const handleSelectExpense = (expenseId) => {
    setSelectedExpenses((prev) =>
      prev.includes(expenseId) ? prev.filter((id) => id !== expenseId) : [...prev, expenseId]
    );
  };

  const handleSelectAll = (event) => {
    if (event.target.checked) {
      setSelectedExpenses(filteredExpenses.map((expense) => expense.id));
    } else {
      setSelectedExpenses([]);
    }
  };

  const handleViewDetails = (expense) => {
    setSelectedExpense(expense);
    setDetailsOpen(true);
  };

  const handleApproveExpense = (expenseId, comment = '') => {
    approveExpense(expenseId, currentManager.name, comment);
    if (comment) {
      addComment(expenseId, {
        author: currentManager.name,
        text: comment,
        timestamp: new Date().toISOString(),
        type: 'approval',
      });
    }
    showNotification({
      type: 'success',
      message: 'Expense approved successfully',
    });
  };

  const handleRejectExpense = (expenseId, comment = '') => {
    rejectExpense(expenseId, currentManager.name, comment);
    if (comment) {
      addComment(expenseId, {
        author: currentManager.name,
        text: comment,
        timestamp: new Date().toISOString(),
        type: 'rejection',
      });
    }
    showNotification({
      type: 'error',
      message: 'Expense rejected',
    });
  };

  const handleBulkAction = (action) => {
    setActionType(action);
    setCommentDialogOpen(true);
  };

  const handleCommentSubmit = () => {
    selectedExpenses.forEach((expenseId) => {
      if (actionType === 'approve') {
        handleApproveExpense(expenseId, commentText);
      } else if (actionType === 'reject') {
        handleRejectExpense(expenseId, commentText);
      }
    });
    setSelectedExpenses([]);
    setCommentText('');
    setCommentDialogOpen(false);
    setActionType('');
  };

  // Get unique values for filters
  const employees = ['all', ...new Set(pendingExpenses.map((e) => e.employee))];
  const categories = ['all', ...new Set(pendingExpenses.map((e) => e.category))];

  // Pagination
  const paginatedExpenses = filteredExpenses.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <LinearProgress sx={{ '& .MuiLinearProgress-bar': { backgroundColor: '#4f46e5' } }} />
          <p className="mt-4 text-lg text-gray-900">Loading pending approvals...</p>
        </div>
      </div>
    );
  }

  return (
    <ExpenseLayout>
      <div className="min-h-screen bg-gray-100">
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-8 flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Expense Approvals</h1>
              <p className="mt-2 text-sm text-gray-500">
                Review and approve employee expense submissions
              </p>
            </div>
            <div className="relative">
              <span className="absolute -top-2 -right-2 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white bg-yellow-600 rounded-full">
                {stats.totalPending}
              </span>
              <Avatar className="bg-indigo-600 w-12 h-12">
                <ApprovalIcon />
              </Avatar>
            </div>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-md p-6 flex items-center">
              <Avatar className="bg-yellow-100 text-yellow-600 mr-4 w-12 h-12">
                <ClockIcon />
              </Avatar>
              <div>
                <p className="text-sm text-gray-500">Pending Approvals</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalPending}</p>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-md p-6 flex items-center">
              <Avatar className="bg-blue-100 text-blue-600 mr-4 w-12 h-12">
                <MoneyIcon />
              </Avatar>
              <div>
                <p className="text-sm text-gray-500">Total Amount</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(stats.totalAmount, 'INR')}
                </p>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-md p-6 flex items-center">
              <Avatar className="bg-red-100 text-red-600 mr-4 w-12 h-12">
                <TrendingUpIcon />
              </Avatar>
              <div>
                <p className="text-sm text-gray-500">High Priority</p>
                <p className="text-2xl font-bold text-red-600">{stats.highPriority}</p>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-md p-6 flex items-center">
              <Avatar className="bg-green-100 text-green-600 mr-4 w-12 h-12">
                <MoneyIcon />
              </Avatar>
              <div>
                <p className="text-sm text-gray-500">Average Amount</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(stats.avgAmount, 'INR')}
                </p>
              </div>
            </div>
          </div>

          {/* Filters and Actions */}
          <div className="bg-white rounded-xl shadow-md p-6 mb-8">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <TextField
                fullWidth
                label="Search expenses"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon className="text-gray-500" />
                    </InputAdornment>
                  ),
                }}
                className="bg-gray-50 rounded-lg"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': { borderColor: 'gray.300' },
                    '&:hover fieldset': { borderColor: 'gray.500' },
                    '&.Mui-focused fieldset': { borderColor: 'indigo.600' },
                  },
                }}
              />
              <TextField
                fullWidth
                select
                label="Employee"
                value={employeeFilter}
                onChange={(e) => setEmployeeFilter(e.target.value)}
                className="bg-gray-50 rounded-lg"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': { borderColor: 'gray.300' },
                    '&:hover fieldset': { borderColor: 'gray.500' },
                    '&.Mui-focused fieldset': { borderColor: 'indigo.600' },
                  },
                }}
              >
                {employees.map((employee) => (
                  <MenuItem key={employee} value={employee}>
                    {employee === 'all' ? 'All Employees' : employee}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                fullWidth
                select
                label="Amount Range"
                value={amountFilter}
                onChange={(e) => setAmountFilter(e.target.value)}
                className="bg-gray-50 rounded-lg"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': { borderColor: 'gray.300' },
                    '&:hover fieldset': { borderColor: 'gray.500' },
                    '&.Mui-focused fieldset': { borderColor: 'indigo.600' },
                  },
                }}
              >
                <MenuItem value="all">All Amounts</MenuItem>
                <MenuItem value="0-10000">₹0 - ₹10K</MenuItem>
                <MenuItem value="10000-50000">₹10K - ₹50K</MenuItem>
                <MenuItem value="50000-100000">₹50K - ₹1L</MenuItem>
                <MenuItem value="100000">₹1L+</MenuItem>
              </TextField>
              <TextField
                fullWidth
                select
                label="Category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-gray-50 rounded-lg"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': { borderColor: 'gray.300' },
                    '&:hover fieldset': { borderColor: 'gray.500' },
                    '&.Mui-focused fieldset': { borderColor: 'indigo.600' },
                  },
                }}
              >
                {categories.map((category) => (
                  <MenuItem key={category} value={category}>
                    {category === 'all' ? 'All Categories' : category}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                fullWidth
                select
                label="Sort by"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-gray-50 rounded-lg"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': { borderColor: 'gray.300' },
                    '&:hover fieldset': { borderColor: 'gray.500' },
                    '&.Mui-focused fieldset': { borderColor: 'indigo.600' },
                  },
                }}
              >
                <MenuItem value="date">Date</MenuItem>
                <MenuItem value="amount">Amount</MenuItem>
                <MenuItem value="employee">Employee</MenuItem>
                <MenuItem value="priority">Priority</MenuItem>
              </TextField>
            </div>

            {/* Bulk Actions */}
            {selectedExpenses.length > 0 && (
              <div className="mt-4 flex gap-4">
                <button
                  className="inline-flex items-center px-4 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors duration-200"
                  onClick={() => handleBulkAction('approve')}
                >
                  <ApproveIcon className="mr-2" fontSize="small" />
                  Approve Selected ({selectedExpenses.length})
                </button>
                <button
                  className="inline-flex items-center px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors duration-200"
                  onClick={() => handleBulkAction('reject')}
                >
                  <RejectIcon className="mr-2" fontSize="small" />
                  Reject Selected ({selectedExpenses.length})
                </button>
              </div>
            )}
          </div>

          {/* Expenses Table */}
          <div className="bg-white rounded-xl shadow-md">
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell padding="checkbox">
                      <Checkbox
                        indeterminate={
                          selectedExpenses.length > 0 &&
                          selectedExpenses.length < filteredExpenses.length
                        }
                        checked={
                          filteredExpenses.length > 0 &&
                          selectedExpenses.length === filteredExpenses.length
                        }
                        onChange={handleSelectAll}
                        sx={{
                          color: 'gray.500',
                          '&.Mui-checked': { color: 'indigo.600' },
                        }}
                      />
                    </TableCell>
                    <TableCell className="text-sm font-semibold text-gray-900">Employee</TableCell>
                    <TableCell className="text-sm font-semibold text-gray-900">Expense</TableCell>
                    <TableCell className="text-sm font-semibold text-gray-900">Category</TableCell>
                    <TableCell className="text-sm font-semibold text-gray-900">Amount</TableCell>
                    <TableCell className="text-sm font-semibold text-gray-900">Date</TableCell>
                    <TableCell className="text-sm font-semibold text-gray-900">Priority</TableCell>
                    <TableCell className="text-sm font-semibold text-gray-900 text-center">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedExpenses.map((expense) => {
                    const priority = getPriority(expense.convertedAmount || expense.amount);
                    return (
                      <TableRow key={expense.id} className="hover:bg-gray-50 transition-colors duration-200">
                        <TableCell padding="checkbox">
                          <Checkbox
                            checked={selectedExpenses.includes(expense.id)}
                            onChange={() => handleSelectExpense(expense.id)}
                            sx={{
                              color: 'gray.500',
                              '&.Mui-checked': { color: 'indigo.600' },
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center">
                            <Avatar className="bg-indigo-100 text-indigo-600 mr-3 w-8 h-8">
                              <PersonIcon fontSize="small" />
                            </Avatar>
                            <p className="text-sm text-gray-900">{expense.employee}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm font-medium text-gray-900">{expense.title}</p>
                          <p className="text-xs text-gray-500">{expense.description.substring(0, 50)}...</p>
                        </TableCell>
                        <TableCell>
                          <span
                            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800"
                          >
                            {expense.category}
                          </span>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm font-medium text-gray-900">
                            {formatCurrency(expense.amount, expense.currency || 'USD')}
                          </p>
                          {expense.currency !== expense.companyCurrency && expense.convertedAmount && (
                            <p className="text-xs text-gray-500">
                              ≈ {formatCurrency(expense.convertedAmount, expense.companyCurrency)}
                            </p>
                          )}
                        </TableCell>
                        <TableCell>
                          <p className="text-sm text-gray-900">
                            {new Date(expense.date).toLocaleDateString()}
                          </p>
                        </TableCell>
                        <TableCell>
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${priority.color}`}
                          >
                            {priority.level}
                          </span>
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex justify-center gap-2">
                            <button
                              className="p-2 text-indigo-600 hover:text-indigo-800 hover:bg-indigo-100 rounded-full transition-colors duration-200"
                              onClick={() => handleViewDetails(expense)}
                              title="View Details"
                            >
                              <ViewIcon fontSize="small" />
                            </button>
                            <button
                              className="p-2 text-green-600 hover:text-green-800 hover:bg-green-100 rounded-full transition-colors duration-200"
                              onClick={() => handleApproveExpense(expense.id)}
                              title="Approve"
                            >
                              <ApproveIcon fontSize="small" />
                            </button>
                            <button
                              className="p-2 text-red-600 hover:text-red-800 hover:bg-red-100 rounded-full transition-colors duration-200"
                              onClick={() => handleRejectExpense(expense.id)}
                              title="Reject"
                            >
                              <RejectIcon fontSize="small" />
                            </button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>

            <TablePagination
              rowsPerPageOptions={[5, 10, 25]}
              component="div"
              count={filteredExpenses.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={(event, newPage) => setPage(newPage)}
              onRowsPerPageChange={(event) => {
                setRowsPerPage(parseInt(event.target.value, 10));
                setPage(0);
              }}
              sx={{
                '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
                  color: 'gray.900',
                },
                '& .MuiTablePagination-actions button': {
                  color: 'indigo.600',
                  '&:hover': { backgroundColor: 'gray.100' },
                },
              }}
            />
          </div>

          {/* Expense Details Dialog */}
          <Dialog
            open={detailsOpen}
            onClose={() => setDetailsOpen(false)}
            maxWidth="md"
            fullWidth
            classes={{ paper: 'bg-white rounded-xl shadow-xl' }}
          >
            <DialogTitle className="px-6 pt-6 text-lg font-semibold text-gray-900">
              Expense Details
            </DialogTitle>
            <DialogContent className="px-6 pb-6">
              {selectedExpense && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{selectedExpense.title}</h3>
                    <p className="text-sm text-gray-500 mb-4">{selectedExpense.description}</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {formatCurrency(selectedExpense.amount, selectedExpense.currency || 'USD')}
                    </p>
                    {selectedExpense.convertedAmount && (
                      <p className="text-sm text-gray-500">
                        ≈ {formatCurrency(selectedExpense.convertedAmount, selectedExpense.companyCurrency)}
                      </p>
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-gray-900">
                      <strong>Employee:</strong> {selectedExpense.employee}
                    </p>
                    <p className="text-sm text-gray-900">
                      <strong>Category:</strong> {selectedExpense.category}
                    </p>
                    <p className="text-sm text-gray-900">
                      <strong>Date:</strong> {new Date(selectedExpense.date).toLocaleDateString()}
                    </p>
                    <p className="text-sm text-gray-900">
                      <strong>Status:</strong> {selectedExpense.status}
                    </p>
                  </div>

                  {/* Approval Chain */}
                  {selectedExpense.approvers && (
                    <div className="col-span-1 md:col-span-2">
                      <h4 className="text-base font-semibold text-gray-900 mb-4">Approval Chain</h4>
                      <div className="space-y-3">
                        {selectedExpense.approvers.map((approver, index) => (
                          <div key={index} className="flex items-center gap-3">
                            <Avatar className={`${getStatusColor(approver.status)} w-10 h-10`}>
                              <PersonIcon fontSize="small" />
                            </Avatar>
                            <div>
                              <p className="text-sm font-medium text-gray-900">{approver.name}</p>
                              <p className="text-xs text-gray-500">{approver.role} - {approver.status}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </DialogContent>
            <DialogActions className="px-6 pb-6">
              <button
                className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors duration-200"
                onClick={() => setDetailsOpen(false)}
              >
                Close
              </button>
              {selectedExpense && (
                <>
                  <button
                    className="px-4 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors duration-200"
                    onClick={() => {
                      handleApproveExpense(selectedExpense.id);
                      setDetailsOpen(false);
                    }}
                  >
                    <ApproveIcon className="mr-2" fontSize="small" />
                    Approve
                  </button>
                  <button
                    className="px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors duration-200"
                    onClick={() => {
                      handleRejectExpense(selectedExpense.id);
                      setDetailsOpen(false);
                    }}
                  >
                    <RejectIcon className="mr-2" fontSize="small" />
                    Reject
                  </button>
                </>
              )}
            </DialogActions>
          </Dialog>

          {/* Comment Dialog for Bulk Actions */}
          <Dialog
            open={commentDialogOpen}
            onClose={() => setCommentDialogOpen(false)}
            maxWidth="sm"
            fullWidth
            classes={{ paper: 'bg-white rounded-xl shadow-xl' }}
          >
            <DialogTitle className="px-6 pt-6 text-lg font-semibold text-gray-900">
              {actionType === 'approve' ? 'Approve' : 'Reject'} Selected Expenses
            </DialogTitle>
            <DialogContent className="px-6 pb-6">
              <p className="text-sm text-gray-500 mb-4">
                Add a comment for your {actionType === 'approve' ? 'approval' : 'rejection'} (optional):
              </p>
              <TextField
                fullWidth
                multiline
                rows={4}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Enter your comment here..."
                className="bg-gray-50 rounded-lg"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': { borderColor: 'gray.300' },
                    '&:hover fieldset': { borderColor: 'gray.500' },
                    '&.Mui-focused fieldset': { borderColor: 'indigo.600' },
                  },
                }}
              />
            </DialogContent>
            <DialogActions className="px-6 pb-6">
              <button
                className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors duration-200"
                onClick={() => setCommentDialogOpen(false)}
              >
                Cancel
              </button>
              <button
                className={`px-4 py-2 ${
                  actionType === 'approve'
                    ? 'bg-green-600 hover:bg-green-700 focus:ring-green-500'
                    : 'bg-red-600 hover:bg-red-700 focus:ring-red-500'
                } text-white font-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors duration-200`}
                onClick={handleCommentSubmit}
              >
                {actionType === 'approve' ? 'Approve' : 'Reject'} ({selectedExpenses.length})
              </button>
            </DialogActions>
          </Dialog>

          {/* Notification Toast */}
          <NotificationToast
            notification={notification}
            onClose={() => showNotification(null)}
          />
        </div>
      </div>
    </ExpenseLayout>
  );
};

export default ManagerDashboard;