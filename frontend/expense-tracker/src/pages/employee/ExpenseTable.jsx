import React, { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography,
  IconButton,
  Chip,
  Card,
  CardContent,
  Grid,
  Tooltip,
  TableSortLabel
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Send as SendIcon,
  Description as DescriptionIcon,
  KeyboardArrowUp as ArrowUpIcon,
  KeyboardArrowDown as ArrowDownIcon
} from '@mui/icons-material';
import StatusBadge from '../../components/StatusBadge';


const ExpenseTable = ({
  expenses,
  onEditExpense,
  onDeleteExpense,
  onSubmitExpense
}) => {
  const [sortField, setSortField] = useState('date');
  const [sortDirection, setSortDirection] = useState('desc');
  const [filterStatus, setFilterStatus] = useState('all');

  // Handle sorting
  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Filter and sort expenses
  const filteredAndSortedExpenses = expenses
    .filter(expense => {
      if (filterStatus === 'all') return true;
      return expense.status === filterStatus;
    })
    .sort((a, b) => {
      let aValue = a[sortField];
      let bValue = b[sortField];

      // Handle different data types
      if (sortField === 'amount') {
        aValue = parseFloat(aValue);
        bValue = parseFloat(bValue);
      } else if (sortField === 'date') {
        aValue = new Date(aValue);
        bValue = new Date(bValue);
      } else {
        aValue = aValue?.toString().toLowerCase() || '';
        bValue = bValue?.toString().toLowerCase() || '';
      }

      if (sortDirection === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  // Handle delete with confirmation
  const handleDeleteClick = (expense) => {
    if (window.confirm(`Are you sure you want to delete "${expense.title}"?`)) {
      onDeleteExpense(expense.id);
    }
  };

  // Empty state component
  const EmptyState = () => (
    <Box sx={{ textAlign: 'center', py: 8 }}>
      <DescriptionIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
      <Typography variant="h6" color="text.primary" gutterBottom>
        No Expenses Found
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Start by adding your first expense
      </Typography>
    </Box>
  );

  // Mobile card layout
  const MobileCards = () => (
    <Box sx={{ display: { xs: 'block', md: 'none' } }}>
      {filteredAndSortedExpenses.map((expense) => (
        <Card key={expense.id} sx={{ mb: 2 }}>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
              <Box sx={{ flex: 1, mr: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                  {expense.title}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{
                  display: '-webkit-box',
                  overflow: 'hidden',
                  WebkitBoxOrient: 'vertical',
                  WebkitLineClamp: 2
                }}>
                  {expense.description}
                </Typography>
              </Box>
              <StatusBadge status={expense.status} />
            </Box>

            <Grid container spacing={1} sx={{ mb: 2 }}>
              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary">
                  Category:
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
                  {expense.category}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption" color="text.secondary">
                  Amount:
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
                  {formatCurrency(expense.amount)}
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="caption" color="text.secondary">
                  Date:
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
                  {formatDate(expense.date)}
                </Typography>
              </Grid>
            </Grid>

            {expense.status === 'DRAFT' && (  // Change Draft to DRAFT
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, pt: 1, borderTop: 1, borderColor: 'divider' }}>
                <Tooltip title="Submit for approval">
                  <IconButton
                    size="small"
                    onClick={() => onSubmitExpense(expense.id)}
                    color="success"
                  >
                    <SendIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Edit expense">
                  <IconButton
                    size="small"
                    onClick={() => onEditExpense(expense)}
                    color="primary"
                  >
                    <EditIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Delete expense">
                  <IconButton
                    size="small"
                    onClick={() => handleDeleteClick(expense)}
                    color="error"
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Box>
            )}
          </CardContent>
        </Card>
      ))}
    </Box>
  );

  // Desktop table layout
  const DesktopTable = () => (
    <TableContainer component={Paper} sx={{ display: { xs: 'none', md: 'block' } }}>
      <Table stickyHeader>
        <TableHead>
          <TableRow>
            <TableCell>
              <TableSortLabel
                active={sortField === 'title'}
                direction={sortField === 'title' ? sortDirection : 'asc'}
                onClick={() => handleSort('title')}
              >
                Title
              </TableSortLabel>
            </TableCell>
            <TableCell>
              <TableSortLabel
                active={sortField === 'category'}
                direction={sortField === 'category' ? sortDirection : 'asc'}
                onClick={() => handleSort('category')}
              >
                Category
              </TableSortLabel>
            </TableCell>
            <TableCell align="right">
              <TableSortLabel
                active={sortField === 'amount'}
                direction={sortField === 'amount' ? sortDirection : 'asc'}
                onClick={() => handleSort('amount')}
              >
                Amount
              </TableSortLabel>
            </TableCell>
            <TableCell>
              <TableSortLabel
                active={sortField === 'date'}
                direction={sortField === 'date' ? sortDirection : 'asc'}
                onClick={() => handleSort('date')}
              >
                Date
              </TableSortLabel>
            </TableCell>
            <TableCell>
              <TableSortLabel
                active={sortField === 'status'}
                direction={sortField === 'status' ? sortDirection : 'asc'}
                onClick={() => handleSort('status')}
              >
                Status
              </TableSortLabel>
            </TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {filteredAndSortedExpenses.map((expense) => (
            <TableRow
              key={expense.id}
              hover
              sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
            >
              <TableCell>
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
                    {expense.title}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{
                      display: '-webkit-box',
                      overflow: 'hidden',
                      WebkitBoxOrient: 'vertical',
                      WebkitLineClamp: 1,
                      maxWidth: '300px'
                    }}
                  >
                    {expense.description}
                  </Typography>
                </Box>
              </TableCell>
              <TableCell>
                <Chip
                  label={expense.category}
                  size="small"
                  variant="outlined"
                  color="primary"
                />
              </TableCell>
              <TableCell align="right">
                <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
                  {formatCurrency(expense.amount)}
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant="body2" color="text.secondary">
                  {formatDate(expense.date)}
                </Typography>
              </TableCell>
              <TableCell>
                <StatusBadge status={expense.status} />
              </TableCell>
              <TableCell align="right">
                {expense.status === 'DRAFT' ? (  // Change Draft to DRAFT
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                    <Tooltip title="Submit for approval">
                      <IconButton
                        size="small"
                        onClick={() => onSubmitExpense(expense.id)}
                        color="success"
                      >
                        <SendIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Edit expense">
                      <IconButton
                        size="small"
                        onClick={() => onEditExpense(expense)}
                        color="primary"
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete expense">
                      <IconButton
                        size="small"
                        onClick={() => handleDeleteClick(expense)}
                        color="error"
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                ) : (
                  <Typography variant="caption" color="text.secondary">
                    View only
                  </Typography>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );

  if (expenses.length === 0) {
    return <EmptyState />;
  }

  return (
    <Box sx={{ space: 2 }}>
      {/* Filters */}
      <Box sx={{
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        alignItems: { sm: 'center' },
        justifyContent: 'space-between',
        gap: 2,
        mb: 3
      }}>
        <FormControl size="small" sx={{ minWidth: 200 }}>
          <InputLabel>Filter by Status</InputLabel>
          <Select
            value={filterStatus}
            label="Filter by Status"
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <MenuItem value="all">All Statuses</MenuItem>
            <MenuItem value="DRAFT">Draft</MenuItem>
            <MenuItem value="SUBMITTED">Submitted</MenuItem>
            <MenuItem value="APPROVED">Approved</MenuItem>
            <MenuItem value="REJECTED">Rejected</MenuItem>
          </Select>
        </FormControl>

        <Typography variant="body2" color="text.secondary">
          Showing {filteredAndSortedExpenses.length} of {expenses.length} expenses
        </Typography>
      </Box>

      {/* Responsive Table/Cards */}
      <DesktopTable />
      <MobileCards />
    </Box>
  );
};

export default ExpenseTable;