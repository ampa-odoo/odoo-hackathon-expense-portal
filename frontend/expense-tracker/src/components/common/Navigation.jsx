import React from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Avatar,
  Menu,
  MenuItem,
  IconButton,
  Chip
} from '@mui/material';
import {
  AccountCircle,
  Logout,
  Dashboard,
  AccountBalance as ExpenseIcon
} from '@mui/icons-material';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

const Navigation = () => {
  const { user, logout, isRole } = useAuth();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = React.useState(null);

  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
    handleClose();
  };

  const getDashboardPath = () => {
    if (isRole('admin')) return '/admin/dashboard';
    if (isRole('manager')) return '/manager/dashboard';
    return '/employee/dashboard';
  };

  const getRoleColor = () => {
    if (isRole('admin')) return 'error';
    if (isRole('manager')) return 'primary';
    return 'success';
  };

  const getNavLinks = () => {
    if (isRole('admin')) {
      return [
        { label: 'Dashboard', path: '/admin/dashboard' },
        { label: 'Users', path: '/admin/users' },
        { label: 'All Expenses', path: '/admin/expenses' },
        { label: 'Reports', path: '/admin/reports' }
      ];
    } else if (isRole('manager')) {
      return [
        { label: 'Dashboard', path: '/manager/dashboard' },
        { label: 'Team Expenses', path: '/manager/expenses' },
        { label: 'Approvals', path: '/manager/approvals' },
        { label: 'Reports', path: '/manager/reports' }
      ];
    } else {
      return [
        { label: 'Dashboard', path: '/employee/dashboard' },
        { label: 'My Expenses', path: '/employee/expenses' },
        { label: 'Submit Expense', path: '/employee/submit' }
      ];
    }
  };

  return (
    <AppBar 
      position="static" 
      sx={{ 
        background: 'linear-gradient(45deg, #667eea 30%, #764ba2 90%)',
        boxShadow: '0 3px 5px 2px rgba(102, 126, 234, .3)'
      }}
    >
      <Toolbar>
        <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
          <ExpenseIcon sx={{ mr: 2 }} />
          <Typography 
            variant="h6" 
            component="div" 
            sx={{ 
              fontWeight: 'bold',
              cursor: 'pointer'
            }}
            onClick={() => navigate(getDashboardPath())}
          >
            ExpenseTracker
          </Typography>
        </Box>
        
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          {getNavLinks().map((link) => (
            <Button 
              key={link.path}
              color="inherit" 
              onClick={() => navigate(link.path)}
              sx={{
                display: { xs: 'none', md: 'block' },
                '&:hover': {
                  backgroundColor: 'rgba(255,255,255,0.1)'
                }
              }}
            >
              {link.label}
            </Button>
          ))}
          
          {user && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, ml: 2 }}>
              <Chip
                label={user.role.toUpperCase()}
                color={getRoleColor()}
                size="small"
                variant="outlined"
                sx={{ 
                  fontWeight: 'bold',
                  color: 'white',
                  borderColor: 'rgba(255,255,255,0.5)',
                  '& .MuiChip-label': {
                    color: 'white'
                  }
                }}
              />
              
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="body2" sx={{ display: { xs: 'none', sm: 'block' } }}>
                  {user.name}
                </Typography>
                
                <IconButton
                  size="large"
                  aria-label="account of current user"
                  aria-controls="menu-appbar"
                  aria-haspopup="true"
                  onClick={handleMenu}
                  color="inherit"
                >
                  <Avatar sx={{ width: 32, height: 32, bgcolor: 'rgba(255,255,255,0.2)' }}>
                    <AccountCircle />
                  </Avatar>
                </IconButton>
                
                <Menu
                  id="menu-appbar"
                  anchorEl={anchorEl}
                  anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'right',
                  }}
                  keepMounted
                  transformOrigin={{
                    vertical: 'top',
                    horizontal: 'right',
                  }}
                  open={Boolean(anchorEl)}
                  onClose={handleClose}
                >
                  <MenuItem onClick={() => { navigate(getDashboardPath()); handleClose(); }}>
                    <Dashboard sx={{ mr: 1 }} />
                    Dashboard
                  </MenuItem>
                  <MenuItem onClick={handleLogout}>
                    <Logout sx={{ mr: 1 }} />
                    Logout
                  </MenuItem>
                </Menu>
              </Box>
            </Box>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navigation;