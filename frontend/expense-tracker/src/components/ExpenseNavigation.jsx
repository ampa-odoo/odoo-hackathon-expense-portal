import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Box,
  Breadcrumbs,
  Link,
  Chip,
  Avatar,
  Divider,
  ListItemIcon,
  ListItemText,
  Badge
} from '@mui/material';
import {
  Menu as MenuIcon,
  AccountCircle as AccountIcon,
  Dashboard as DashboardIcon,
  Receipt as ExpenseIcon,
  CheckCircle as ApprovalIcon,
  BarChart as ReportsIcon,
  Logout as LogoutIcon,
  Settings as SettingsIcon,
  Notifications as NotificationIcon,
  NavigateNext as NavigateNextIcon
} from '@mui/icons-material';

// Import hooks
import { useAuth } from '../hooks/useAuth';
import { useExpense } from '../hooks/useExpense';

/**
 * ExpenseNavigation Component
 * Navigation bar for expense management system with role-based menus
 */
const ExpenseNavigation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { expenses } = useExpense();
  
  // Local state
  const [anchorEl, setAnchorEl] = useState(null);
  const [mobileMenuAnchorEl, setMobileMenuAnchorEl] = useState(null);

  // Calculate notification count (pending approvals for managers)
  const notificationCount = user?.role === 'manager' 
    ? expenses.filter(expense => 
        expense.status === 'Waiting Approval' &&
        expense.approvers?.some(approver => 
          approver.name === user.name && approver.status === 'Pending'
        )
      ).length 
    : 0;

  // Get navigation items based on user role
  const getNavigationItems = () => {
    const items = [];
    
    switch (user?.role) {
      case 'admin':
        items.push(
          { label: 'Dashboard', path: '/admin/dashboard', icon: <DashboardIcon /> },
          { label: 'Reports', path: '/reports', icon: <ReportsIcon /> }
        );
        break;
      case 'manager':
        items.push(
          { label: 'Dashboard', path: '/manager/dashboard', icon: <DashboardIcon /> },
          { 
            label: 'Approvals', 
            path: '/manager/approvals', 
            icon: <ApprovalIcon />,
            badge: notificationCount > 0 ? notificationCount : null
          },
          { label: 'Reports', path: '/manager/reports', icon: <ReportsIcon /> }
        );
        break;
      case 'employee':
        items.push(
          { label: 'Dashboard', path: '/employee/dashboard', icon: <DashboardIcon /> },
          { label: 'My Expenses', path: '/employee/expenses', icon: <ExpenseIcon /> }
        );
        break;
    }
    
    return items;
  };

  // Generate breadcrumbs based on current path
  const getBreadcrumbs = () => {
    const pathSegments = location.pathname.split('/').filter(Boolean);
    const breadcrumbs = [{ label: 'Home', path: '/' }];
    
    const pathMap = {
      'admin': 'Admin',
      'manager': 'Manager',
      'employee': 'Employee',
      'dashboard': 'Dashboard',
      'approvals': 'Approvals',
      'reports': 'Reports',
      'expenses': 'Expenses'
    };
    
    let currentPath = '';
    pathSegments.forEach((segment) => {
      currentPath += `/${segment}`;
      breadcrumbs.push({
        label: pathMap[segment] || segment.charAt(0).toUpperCase() + segment.slice(1),
        path: currentPath
      });
    });
    
    return breadcrumbs;
  };

  // Event handlers
  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleMobileMenuOpen = (event) => {
    setMobileMenuAnchorEl(event.currentTarget);
  };

  const handleMobileMenuClose = () => {
    setMobileMenuAnchorEl(null);
  };

  const handleNavigate = (path) => {
    navigate(path);
    handleMobileMenuClose();
  };

  const handleLogout = () => {
    logout();
    handleMenuClose();
  };

  const navigationItems = getNavigationItems();
  const breadcrumbs = getBreadcrumbs();

  return (
    <>
      <AppBar position="static" elevation={1}>
        <div className="px-4 lg:px-6">
          <div className="flex items-center justify-between h-16">
            {/* Mobile menu button */}
            <IconButton
              edge="start"
              color="inherit"
              aria-label="menu"
              onClick={handleMobileMenuOpen}
              className="mr-4 lg:hidden"
            >
              <MenuIcon />
            </IconButton>

            {/* Logo/Title */}
            <h1 className="text-xl font-semibold text-white flex-grow hidden md:block">
              Expense Manager
            </h1>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-2">
              {navigationItems.map((item) => (
                <Button
                  key={item.path}
                  color="inherit"
                  startIcon={item.badge ? 
                    <Badge badgeContent={item.badge} color="error">
                      {item.icon}
                    </Badge> : 
                    item.icon
                  }
                  onClick={() => handleNavigate(item.path)}
                  className={`${
                    location.pathname === item.path 
                      ? 'bg-white bg-opacity-10' 
                      : 'hover:bg-white hover:bg-opacity-10'
                  }`}
                >
                  {item.label}
                </Button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              {/* Notifications */}
              {notificationCount > 0 && (
                <IconButton 
                  color="inherit" 
                  onClick={() => handleNavigate('/manager/approvals')}
                >
                  <Badge badgeContent={notificationCount} color="error">
                    <NotificationIcon />
                  </Badge>
                </IconButton>
              )}

              {/* User Menu */}
              <IconButton
                size="large"
                aria-label="account of current user"
                aria-controls="primary-search-account-menu"
                aria-haspopup="true"
                onClick={handleMenuOpen}
                color="inherit"
              >
                <AccountIcon />
              </IconButton>
            </div>
          </div>
        </div>

        {/* Breadcrumbs */}
        {breadcrumbs.length > 1 && (
          <div className="px-4 lg:px-6 pb-2 bg-blue-800">
            <Breadcrumbs
              separator={<NavigateNextIcon fontSize="small" />}
              aria-label="breadcrumb"
              className="text-white"
            >
              {breadcrumbs.map((crumb, index) => (
                <Link
                  key={crumb.path}
                  color={index === breadcrumbs.length - 1 ? 'inherit' : 'rgba(255,255,255,0.7)'}
                  onClick={() => index < breadcrumbs.length - 1 && handleNavigate(crumb.path)}
                  className={`${
                    index < breadcrumbs.length - 1 
                      ? 'cursor-pointer hover:underline' 
                      : 'cursor-default'
                  } no-underline`}
                >
                  {crumb.label}
                </Link>
              ))}
            </Breadcrumbs>
          </div>
        )}
      </AppBar>

      {/* User Account Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <div className="px-4 py-2">
          <div className="flex items-center gap-4">
            <Avatar className="bg-blue-600">
              {user?.name?.charAt(0)}
            </Avatar>
            <div>
              <p className="font-medium text-gray-900">
                {user?.name}
              </p>
              <Chip 
                label={user?.role} 
                size="small" 
                color="primary" 
                variant="outlined"
              />
            </div>
          </div>
        </div>
        <Divider />
        <MenuItem onClick={handleMenuClose}>
          <ListItemIcon>
            <SettingsIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Settings</ListItemText>
        </MenuItem>
        <MenuItem onClick={handleLogout}>
          <ListItemIcon>
            <LogoutIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Logout</ListItemText>
        </MenuItem>
      </Menu>

      {/* Mobile Menu */}
      <Menu
        anchorEl={mobileMenuAnchorEl}
        open={Boolean(mobileMenuAnchorEl)}
        onClose={handleMobileMenuClose}
        transformOrigin={{ horizontal: 'left', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'left', vertical: 'bottom' }}
      >
        {navigationItems.map((item) => (
          <MenuItem key={item.path} onClick={() => handleNavigate(item.path)}>
            <ListItemIcon>
              {item.badge ? 
                <Badge badgeContent={item.badge} color="error">
                  {item.icon}
                </Badge> : 
                item.icon
              }
            </ListItemIcon>
            <ListItemText>{item.label}</ListItemText>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};

export default ExpenseNavigation;