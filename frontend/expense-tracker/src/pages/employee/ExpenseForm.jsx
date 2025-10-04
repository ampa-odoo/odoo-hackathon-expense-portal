import React, { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  Button,
  MenuItem,
  Typography,
  Grid,
  Alert,
  CircularProgress,
  Paper
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
import { Save as SaveIcon, Add as AddIcon } from '@mui/icons-material';
import { expenseCategories, determineStatus, generateExpenseId } from '../../utils/mockExpenses';

/**
 * ExpenseForm Component using Material-UI
 * 
 * Features:
 * - Material-UI form components
 * - Form validation
 * - Edit mode support
 * - Auto-status determination
 * - Responsive design
 */
const ExpenseForm = ({ 
  onSubmit, 
  onCancel, 
  initialData = null,
  isEditMode = false 
}) => {
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    amount: '',
    date: '',
    paidBy: 'Cash',
    description: ''
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Populate form with initial data for edit mode
  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.description || initialData.title || '',
        category: initialData.category || '',
        amount: initialData.amount?.toString() || '',
        date: initialData.date || '',
        paidBy: initialData.paidBy || 'Cash',
        description: initialData.remarks || initialData.description || ''
      });
    }
  }, [initialData]);

  // Handle input changes
  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear field error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};

    // Title validation
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    } else if (formData.title.trim().length < 3) {
      newErrors.title = 'Title must be at least 3 characters';
    }

    // Category validation
    if (!formData.category) {
      newErrors.category = 'Category is required';
    }

    // Amount validation
    if (!formData.amount) {
      newErrors.amount = 'Amount is required';
    } else {
      const amount = parseFloat(formData.amount);
      if (isNaN(amount) || amount <= 0) {
        newErrors.amount = 'Amount must be greater than 0';
      } else if (amount > 999999) {
        newErrors.amount = 'Amount cannot exceed ₹999,999';
      }
    }

    // Date validation
    if (!formData.date) {
      newErrors.date = 'Date is required';
    } else {
      const selectedDate = new Date(formData.date);
      const today = new Date();
      today.setHours(23, 59, 59, 999); // End of today
      
      if (selectedDate > today) {
        newErrors.date = 'Date cannot be in the future';
      }
    }

    // PaidBy validation
    if (!formData.paidBy) {
      newErrors.paidBy = 'Payment method is required';
    }

    // Description validation (optional, so reduced requirements)
    if (formData.description.trim() && formData.description.trim().length < 3) {
      newErrors.description = 'Description must be at least 3 characters if provided';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const amount = parseFloat(formData.amount);
      
      // Map frontend fields to backend fields
      const expenseData = {
        description: formData.title.trim(),  // Frontend 'title' → Backend 'description'
        category: formData.category,
        date: formData.date,
        paidBy: formData.paidBy,
        remarks: formData.description.trim() || null,  // Frontend 'description' → Backend 'remarks'
        amount
      };

      if (isEditMode && initialData) {
        // Edit existing expense
        await onSubmit({
          ...initialData,
          ...expenseData
        });
      } else {
        // Create new expense
        await onSubmit(expenseData);
      }
    } catch (error) {
      console.error('Error submitting expense:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Get today's date for max date attribute
  const today = new Date().toISOString().split('T')[0];

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
      <Grid container spacing={3}>
        {/* Title Field */}
        <Grid item xs={12}>
          <TextField
            fullWidth
            label="Expense Title"
            value={formData.title}
            onChange={(e) => handleInputChange('title', e.target.value)}
            error={!!errors.title}
            helperText={errors.title}
            placeholder="e.g., Business lunch with client"
            inputProps={{ maxLength: 100 }}
            required
          />
        </Grid>

        {/* Category and Amount Row */}
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            select
            label="Category"
            value={formData.category}
            onChange={(e) => handleInputChange('category', e.target.value)}
            error={!!errors.category}
            helperText={errors.category}
            required
          >
            {expenseCategories.map((category) => (
              <MenuItem key={category} value={category}>
                {category}
              </MenuItem>
            ))}
          </TextField>
        </Grid>

        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            type="number"
            label="Amount (₹)"
            value={formData.amount}
            onChange={(e) => handleInputChange('amount', e.target.value)}
            error={!!errors.amount}
            helperText={errors.amount}
            placeholder="0.00"
            inputProps={{ min: 0, step: 0.01, max: 999999 }}
            required
          />
        </Grid>

        {/* Date and Paid By Row */}
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            type="date"
            label="Date"
            value={formData.date}
            onChange={(e) => handleInputChange('date', e.target.value)}
            error={!!errors.date}
            helperText={errors.date}
            InputLabelProps={{ shrink: true }}
            inputProps={{ max: today }}
            required
          />
        </Grid>

        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            select
            label="Paid By"
            value={formData.paidBy}
            onChange={(e) => handleInputChange('paidBy', e.target.value)}
            error={!!errors.paidBy}
            helperText={errors.paidBy}
            required
          >
            <MenuItem value="Cash">Cash</MenuItem>
            <MenuItem value="Company Card">Company Card</MenuItem>
            <MenuItem value="Personal Card">Personal Card</MenuItem>
            <MenuItem value="Bank Transfer">Bank Transfer</MenuItem>
            <MenuItem value="Other">Other</MenuItem>
          </TextField>
        </Grid>

        {/* Remarks Field (Optional) */}
        <Grid item xs={12}>
          <TextField
            fullWidth
            multiline
            rows={3}
            label="Additional Notes (Optional)"
            value={formData.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
            error={!!errors.description}
            helperText={errors.description || `${formData.description.length}/500 characters`}
            placeholder="Add any additional details or remarks..."
            inputProps={{ maxLength: 500 }}
          />
        </Grid>

        {/* Auto-approval Info */}
        {formData.amount && !isNaN(parseFloat(formData.amount)) && (
          <Grid item xs={12}>
            <Alert 
              severity={parseFloat(formData.amount) <= 5000 ? 'success' : 'info'}
              sx={{ mt: 1 }}
            >
              <Typography variant="body2">
                <strong>Auto-approval:</strong>{' '}
                {parseFloat(formData.amount) <= 5000 
                  ? 'This expense will be automatically approved' 
                  : 'This expense will require manager approval'
                }
              </Typography>
            </Alert>
          </Grid>
        )}

        {/* Form Actions */}
        <Grid item xs={12}>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, pt: 2 }}>
            <Button
              variant="outlined"
              onClick={onCancel}
              disabled={isSubmitting}
              size="large"
            >
              Cancel
            </Button>
            <LoadingButton
              type="submit"
              variant="contained"
              loading={isSubmitting}
              loadingPosition="start"
              startIcon={isEditMode ? <SaveIcon /> : <AddIcon />}
              size="large"
            >
              {isEditMode ? 'Update Expense' : 'Add Expense'}
            </LoadingButton>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ExpenseForm;