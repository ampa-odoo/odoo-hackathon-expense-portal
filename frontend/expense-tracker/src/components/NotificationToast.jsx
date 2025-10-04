import React from 'react';
import { Alert } from '@mui/material';
import { CheckCircle, Error, Warning, Info } from '@mui/icons-material';

/**
 * NotificationToast Component
 * Displays toast notifications for user actions with different types and auto-dismiss
 */
const NotificationToast = ({ notification, onClose }) => {
  if (!notification) return null;

  // Icon mapping for different notification types
  const iconMap = {
    success: <CheckCircle />,
    error: <Error />,
    warning: <Warning />,
    info: <Info />
  };

  // Severity mapping for Material-UI Alert
  const severityMap = {
    success: 'success',
    error: 'error', 
    warning: 'warning',
    info: 'info'
  };

  return (
    <div 
      style={{
        position: 'fixed',
        top: 20,
        right: 20,
        zIndex: 1300,
        minWidth: 300,
        maxWidth: 500
      }}
    >
      <Alert 
        severity={severityMap[notification.type]}
        onClose={onClose}
        icon={iconMap[notification.type]}
        sx={{
          mb: 1,
          boxShadow: 3,
          '& .MuiAlert-message': {
            fontSize: '0.875rem'
          }
        }}
      >
        {notification.message}
      </Alert>
    </div>
  );
};

export default NotificationToast;