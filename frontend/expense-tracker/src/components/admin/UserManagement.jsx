import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Typography,
  Chip,
  IconButton,
  Tooltip,
  Alert,
  Snackbar
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Person as PersonIcon,
  Group as GroupIcon
} from '@mui/icons-material';
import Table from '../common/Table';
import FormModal from '../common/FormModal';
import * as userService from '../../services/userService';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [showAssignManagerModal, setShowAssignManagerModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [notification, setNotification] = useState({ open: false, message: '', severity: 'success' });

  // Load users on component mount
  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await userService.getAllUsers();
      // Transform backend data to match table format
      const transformedUsers = response.users.map(user => ({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt,
        managers: user.managers || [],
        managedEmployees: user.managedEmployees || []
      }));
      setUsers(transformedUsers);
    } catch (err) {
      console.error('Failed to load users:', err);
      const errorMsg = err.response?.data?.error || 'Failed to load users';
      showNotification(errorMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const showNotification = (message, severity = 'success') => {
    setNotification({ open: true, message, severity });
  };

  const handleAddUser = async (userData) => {
    try {
      const response = await userService.createUser(userData);
      showNotification(response.message || 'User added successfully');
      setShowAddUserModal(false);
      // Reload users to get updated list
      await loadUsers();
    } catch (err) {
      console.error('Failed to add user:', err);
      const errorMsg = err.response?.data?.error || 'Failed to add user';
      showNotification(errorMsg, 'error');
    }
  };

  const handleAssignManager = async (managerData) => {
    try {
      const response = await userService.assignManager(selectedUser.id, managerData.managerId);
      showNotification(response.message || 'Manager assigned successfully');
      setShowAssignManagerModal(false);
      setSelectedUser(null);
      // Reload users to get updated relationships
      await loadUsers();
    } catch (err) {
      console.error('Failed to assign manager:', err);
      const errorMsg = err.response?.data?.error || 'Failed to assign manager';
      showNotification(errorMsg, 'error');
    }
  };

  const openAssignManagerModal = (user) => {
    setSelectedUser(user);
    setShowAssignManagerModal(true);
  };

  // Define table columns
  const columns = [
    {
      id: 'name',
      label: 'Name',
      minWidth: 150
    },
    {
      id: 'email',
      label: 'Email',
      minWidth: 200
    },
    {
      id: 'role',
      label: 'Role',
      minWidth: 120,
      render: (value) => (
        <Chip 
          label={value} 
          color={value === 'ADMIN' ? 'primary' : value === 'MANAGER' ? 'secondary' : 'default'}
          size="small"
        />
      )
    },
    {
      id: 'managers',
      label: 'Manager',
      minWidth: 150,
      render: (value) => {
        if (!value || value.length === 0) return 'No Manager';
        return value.map(m => m.manager.name).join(', ');
      }
    },
    {
      id: 'isActive',
      label: 'Status',
      minWidth: 100,
      render: (value) => (
        <Chip 
          label={value ? 'Active' : 'Inactive'} 
          color={value ? 'success' : 'default'}
          size="small"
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
          <Tooltip title="Assign Manager">
            <IconButton
              size="small"
              onClick={() => openAssignManagerModal(row)}
              color="primary"
            >
              <GroupIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      )
    }
  ];

  // Form fields for adding new user
  const addUserFields = [
    {
      id: 'name',
      label: 'Full Name',
      type: 'text',
      required: true
    },
    {
      id: 'email',
      label: 'Email Address',
      type: 'email',
      required: true
    },
    {
      id: 'role',
      label: 'Role',
      type: 'select',
      required: true,
      options: [
        { value: 'ADMIN', label: 'Admin' },
        { value: 'MANAGER', label: 'Manager' },
        { value: 'EMPLOYEE', label: 'Employee' }
      ]
    }
  ];

  // Form fields for assigning manager - filter to show only managers and admins
  const managerOptions = users
    .filter(u => (u.role === 'MANAGER' || u.role === 'ADMIN') && u.id !== selectedUser?.id)
    .map(manager => ({
      value: manager.id,
      label: `${manager.name} (${manager.role})`
    }));

  const assignManagerFields = [
    {
      id: 'managerId',
      label: 'Select Manager',
      type: 'select',
      required: true,
      options: managerOptions
    }
  ];

  if (loading) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography>Loading users...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight={600}>
          User Management
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setShowAddUserModal(true)}
          sx={{ borderRadius: 2 }}
        >
          Add User
        </Button>
      </Box>

      {/* Users Table */}
      <Table
        columns={columns}
        data={users}
        title={`Users (${users.length})`}
        emptyMessage="No users found"
      />

      {/* Add User Modal */}
      <FormModal
        open={showAddUserModal}
        onClose={() => setShowAddUserModal(false)}
        title="Add New User"
        fields={addUserFields}
        onSubmit={handleAddUser}
        submitLabel="Add User"
      />

      {/* Assign Manager Modal */}
      <FormModal
        open={showAssignManagerModal}
        onClose={() => {
          setShowAssignManagerModal(false);
          setSelectedUser(null);
        }}
        title={`Assign Manager to ${selectedUser?.name}`}
        fields={assignManagerFields}
        onSubmit={handleAssignManager}
        submitLabel="Assign Manager"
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

export default UserManagement;