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
import { mockManagers, mockDepartments, mockRoles, apiSimulation } from '../../data/mockData';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [showAssignManagerModal, setShowAssignManagerModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [notification, setNotification] = useState({ open: false, message: '', severity: 'success' });

  // Load users on component mount
  useEffect(() => {
    const loadUsersData = async () => {
      try {
        setLoading(true);
        const usersData = await apiSimulation.getUsers();
        setUsers(usersData);
      } catch (err) {
        console.error('Failed to load users:', err);
        showNotification('Failed to load users', 'error');
      } finally {
        setLoading(false);
      }
    };
    
    loadUsersData();
  }, []);

  const showNotification = (message, severity = 'success') => {
    setNotification({ open: true, message, severity });
  };

  const handleAddUser = async (userData) => {
    try {
      const newUser = await apiSimulation.addUser(userData);
      setUsers(prev => [...prev, newUser]);
      showNotification('User added successfully');
      setShowAddUserModal(false);
    } catch (err) {
      console.error('Failed to add user:', err);
      showNotification('Failed to add user', 'error');
    }
  };

  const handleAssignManager = async (managerData) => {
    try {
      const updatedUser = await apiSimulation.assignManager(selectedUser.id, managerData.managerId);
      if (updatedUser) {
        setUsers(prev => prev.map(user => 
          user.id === selectedUser.id ? updatedUser : user
        ));
        showNotification('Manager assigned successfully');
        setShowAssignManagerModal(false);
        setSelectedUser(null);
      }
    } catch (err) {
      console.error('Failed to assign manager:', err);
      showNotification('Failed to assign manager', 'error');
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
          color={value === 'admin' ? 'primary' : value === 'manager' ? 'secondary' : 'default'}
          size="small"
        />
      )
    },
    {
      id: 'department',
      label: 'Department',
      minWidth: 120
    },
    {
      id: 'manager',
      label: 'Manager',
      minWidth: 150,
      render: (value) => value || 'No Manager'
    },
    {
      id: 'status',
      label: 'Status',
      minWidth: 100,
      render: (value) => (
        <Chip 
          label={value} 
          color={value === 'active' ? 'success' : 'default'}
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
      name: 'name',
      label: 'Full Name',
      type: 'text',
      required: true
    },
    {
      name: 'email',
      label: 'Email Address',
      type: 'email',
      required: true
    },
    {
      name: 'role',
      label: 'Role',
      type: 'select',
      required: true,
      options: mockRoles.map(role => ({ value: role, label: role }))
    },
    {
      name: 'department',
      label: 'Department',
      type: 'select',
      required: true,
      options: mockDepartments.map(dept => ({ value: dept, label: dept }))
    }
  ];

  // Form fields for assigning manager
  const assignManagerFields = [
    {
      name: 'managerId',
      label: 'Select Manager',
      type: 'select',
      required: true,
      options: mockManagers.map(manager => ({ 
        value: manager.id, 
        label: `${manager.name} (${manager.role})` 
      }))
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
        submitText="Add User"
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
        submitText="Assign Manager"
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