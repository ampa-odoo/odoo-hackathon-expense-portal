import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Typography,
  IconButton,
  Divider,
  CircularProgress
} from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';

const FormModal = ({
  open,
  onClose,
  onSubmit,
  title,
  fields,
  initialData = {},
  submitLabel = 'Submit',
  cancelLabel = 'Cancel',
  loading = false,
  maxWidth = 'sm'
}) => {
  const [formData, setFormData] = useState(initialData);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (open) {
      setFormData(initialData);
      setErrors({});
    }
  }, [open]);

  const handleChange = (fieldId, value) => {
    setFormData(prev => ({
      ...prev,
      [fieldId]: value
    }));
    
    // Clear error when user starts typing
    if (errors[fieldId]) {
      setErrors(prev => ({
        ...prev,
        [fieldId]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    fields.forEach(field => {
      if (field.required && (!formData[field.id] || formData[field.id] === '')) {
        newErrors[field.id] = `${field.label} is required`;
      }
      
      if (field.validation) {
        const validationError = field.validation(formData[field.id], formData);
        if (validationError) {
          newErrors[field.id] = validationError;
        }
      }
    });
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  const renderField = (field) => {
    const commonProps = {
      fullWidth: true,
      margin: 'normal',
      value: formData[field.id] || '',
      error: !!errors[field.id],
      helperText: errors[field.id],
      disabled: loading
    };

    switch (field.type) {
      case 'select':
        return (
          <FormControl key={field.id} {...commonProps}>
            <InputLabel id={`${field.id}-label`}>{field.label}</InputLabel>
            <Select
              labelId={`${field.id}-label`}
              label={field.label}
              value={formData[field.id] || ''}
              onChange={(e) => handleChange(field.id, e.target.value)}
            >
              {field.options?.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        );
      
      case 'number':
        return (
          <TextField
            key={field.id}
            {...commonProps}
            label={field.label}
            type="number"
            inputProps={{ min: field.min, max: field.max, step: field.step }}
            onChange={(e) => handleChange(field.id, parseFloat(e.target.value) || '')}
          />
        );
      
      case 'email':
        return (
          <TextField
            key={field.id}
            {...commonProps}
            label={field.label}
            type="email"
            onChange={(e) => handleChange(field.id, e.target.value)}
          />
        );
      
      case 'textarea':
        return (
          <TextField
            key={field.id}
            {...commonProps}
            label={field.label}
            multiline
            rows={field.rows || 3}
            onChange={(e) => handleChange(field.id, e.target.value)}
          />
        );
      
      default:
        return (
          <TextField
            key={field.id}
            {...commonProps}
            label={field.label}
            type={field.type || 'text'}
            onChange={(e) => handleChange(field.id, e.target.value)}
          />
        );
    }
  };

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth={maxWidth} 
      fullWidth
      PaperProps={{
        sx: { borderRadius: 2 }
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6" component="div">
            {title}
          </Typography>
          <IconButton
            onClick={onClose}
            size="small"
            disabled={loading}
            sx={{ color: 'grey.500' }}
          >
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>
      
      <Divider />
      
      <form onSubmit={handleSubmit}>
        <DialogContent sx={{ pt: 2 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {fields.map(renderField)}
          </Box>
        </DialogContent>
        
        <Divider />
        
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button 
            onClick={onClose} 
            disabled={loading}
            color="inherit"
          >
            {cancelLabel}
          </Button>
          <Button 
            type="submit" 
            variant="contained" 
            disabled={loading}
            startIcon={loading ? <CircularProgress size={16} /> : null}
          >
            {loading ? 'Processing...' : submitLabel}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default FormModal;