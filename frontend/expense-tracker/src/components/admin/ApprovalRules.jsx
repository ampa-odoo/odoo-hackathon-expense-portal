import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Typography,
  Paper,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  IconButton,
  Tooltip,
  Alert,
  Snackbar,
  Chip
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Save as SaveIcon,
  Cancel as CancelIcon
} from '@mui/icons-material';
import Table from '../common/Table';
import { mockManagers, mockDepartments, apiSimulation } from '../../data/mockData';

const ApprovalRules = () => {
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    ruleName: '',
    managerId: '',
    threshold: '',
    approvalPercentage: '',
    department: 'All',
    description: ''
  });
  const [editingRule, setEditingRule] = useState(null);
  const [notification, setNotification] = useState({ open: false, message: '', severity: 'success' });

  // Load approval rules on component mount
  useEffect(() => {
    const loadRulesData = async () => {
      try {
        setLoading(true);
        const rulesData = await apiSimulation.getApprovalRules();
        setRules(rulesData);
      } catch (err) {
        console.error('Failed to load approval rules:', err);
        showNotification('Failed to load approval rules', 'error');
      } finally {
        setLoading(false);
      }
    };
    
    loadRulesData();
  }, []);

  const showNotification = (message, severity = 'success') => {
    setNotification({ open: true, message, severity });
  };

  const handleFormChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const resetForm = () => {
    setFormData({
      ruleName: '',
      managerId: '',
      threshold: '',
      approvalPercentage: '',
      department: 'All',
      description: ''
    });
    setEditingRule(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.ruleName || !formData.managerId || !formData.threshold || !formData.approvalPercentage) {
      showNotification('Please fill in all required fields', 'error');
      return;
    }

    try {
      const manager = mockManagers.find(m => m.id === parseInt(formData.managerId));
      const ruleData = {
        ...formData,
        managerId: parseInt(formData.managerId),
        manager: manager?.name,
        threshold: parseFloat(formData.threshold),
        approvalPercentage: parseFloat(formData.approvalPercentage)
      };

      if (editingRule) {
        // Update existing rule
        const updatedRule = await apiSimulation.updateApprovalRule(editingRule.id, ruleData);
        if (updatedRule) {
          setRules(prev => prev.map(rule => 
            rule.id === editingRule.id ? updatedRule : rule
          ));
          showNotification('Approval rule updated successfully');
        }
      } else {
        // Add new rule
        const newRule = await apiSimulation.addApprovalRule(ruleData);
        setRules(prev => [...prev, newRule]);
        showNotification('Approval rule added successfully');
      }
      
      resetForm();
    } catch (err) {
      console.error('Failed to save approval rule:', err);
      showNotification('Failed to save approval rule', 'error');
    }
  };

  const handleEdit = (rule) => {
    setFormData({
      ruleName: rule.ruleName,
      managerId: rule.managerId.toString(),
      threshold: rule.threshold.toString(),
      approvalPercentage: rule.approvalPercentage.toString(),
      department: rule.department,
      description: rule.description || ''
    });
    setEditingRule(rule);
  };

  const handleDelete = async (ruleId) => {
    if (window.confirm('Are you sure you want to delete this approval rule?')) {
      try {
        await apiSimulation.deleteApprovalRule(ruleId);
        setRules(prev => prev.filter(rule => rule.id !== ruleId));
        showNotification('Approval rule deleted successfully');
      } catch (err) {
        console.error('Failed to delete approval rule:', err);
        showNotification('Failed to delete approval rule', 'error');
      }
    }
  };

  const handleToggleStatus = async (rule) => {
    try {
      const updatedRule = await apiSimulation.updateApprovalRule(rule.id, {
        isActive: !rule.isActive
      });
      if (updatedRule) {
        setRules(prev => prev.map(r => 
          r.id === rule.id ? updatedRule : r
        ));
        showNotification(`Rule ${updatedRule.isActive ? 'activated' : 'deactivated'} successfully`);
      }
    } catch (err) {
      console.error('Failed to update rule status:', err);
      showNotification('Failed to update rule status', 'error');
    }
  };

  // Define table columns
  const columns = [
    {
      id: 'ruleName',
      label: 'Rule Name',
      minWidth: 200
    },
    {
      id: 'manager',
      label: 'Manager',
      minWidth: 150
    },
    {
      id: 'department',
      label: 'Department',
      minWidth: 120
    },
    {
      id: 'threshold',
      label: 'Threshold',
      minWidth: 100,
      type: 'currency'
    },
    {
      id: 'approvalPercentage',
      label: 'Approval %',
      minWidth: 100,
      type: 'percentage'
    },
    {
      id: 'isActive',
      label: 'Status',
      minWidth: 100,
      render: (value, row) => (
        <FormControlLabel
          control={
            <Switch
              checked={value}
              onChange={() => handleToggleStatus(row)}
              size="small"
            />
          }
          label={value ? 'Active' : 'Inactive'}
          sx={{ ml: 0 }}
        />
      )
    },
    {
      id: 'actions',
      label: 'Actions',
      minWidth: 120,
      align: 'center',
      render: (value, row) => (
        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
          <Tooltip title="Edit Rule">
            <IconButton
              size="small"
              onClick={() => handleEdit(row)}
              color="primary"
            >
              <EditIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete Rule">
            <IconButton
              size="small"
              onClick={() => handleDelete(row.id)}
              color="error"
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      )
    }
  ];

  const departmentOptions = ['All', ...mockDepartments];

  if (loading) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography>Loading approval rules...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Typography variant="h5" fontWeight={600} sx={{ mb: 3 }}>
        Approval Rules Management
      </Typography>

      {/* Add/Edit Rule Form */}
      <Paper sx={{ p: 3, mb: 3, borderRadius: 2 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          {editingRule ? 'Edit Approval Rule' : 'Add New Approval Rule'}
        </Typography>
        
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Rule Name"
                value={formData.ruleName}
                onChange={(e) => handleFormChange('ruleName', e.target.value)}
                required
                placeholder="e.g., Small Expense Auto-Approval"
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Select Manager</InputLabel>
                <Select
                  value={formData.managerId}
                  label="Select Manager"
                  onChange={(e) => handleFormChange('managerId', e.target.value)}
                >
                  {mockManagers.map((manager) => (
                    <MenuItem key={manager.id} value={manager.id}>
                      {manager.name} ({manager.role})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Threshold Amount ($)"
                type="number"
                value={formData.threshold}
                onChange={(e) => handleFormChange('threshold', e.target.value)}
                required
                inputProps={{ min: 0, step: 0.01 }}
              />
            </Grid>
            
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Approval Percentage (%)"
                type="number"
                value={formData.approvalPercentage}
                onChange={(e) => handleFormChange('approvalPercentage', e.target.value)}
                required
                inputProps={{ min: 0, max: 100 }}
              />
            </Grid>
            
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Department</InputLabel>
                <Select
                  value={formData.department}
                  label="Department"
                  onChange={(e) => handleFormChange('department', e.target.value)}
                >
                  {departmentOptions.map((dept) => (
                    <MenuItem key={dept} value={dept}>
                      {dept}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description (Optional)"
                multiline
                rows={2}
                value={formData.description}
                onChange={(e) => handleFormChange('description', e.target.value)}
                placeholder="Brief description of this approval rule..."
              />
            </Grid>
            
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={editingRule ? <SaveIcon /> : <AddIcon />}
                  sx={{ borderRadius: 2 }}
                >
                  {editingRule ? 'Update Rule' : 'Add Rule'}
                </Button>
                
                {editingRule && (
                  <Button
                    variant="outlined"
                    startIcon={<CancelIcon />}
                    onClick={resetForm}
                    sx={{ borderRadius: 2 }}
                  >
                    Cancel
                  </Button>
                )}
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>

      {/* Rules Table */}
      <Table
        columns={columns}
        data={rules}
        title={`Approval Rules (${rules.length})`}
        emptyMessage="No approval rules found"
      />

      {/* Notification Snackbar */}
      <Snackbar
        open={notification.open}
        autoHideDuration={6000}
        onClose={() => setNotification({ ...notification, open: false })}
      >
        <Alert 
          onClose={() => setNotification({ ...notification, open: false })} 
          severity={notification.severity}
          sx={{ width: '100%' }}
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ApprovalRules;