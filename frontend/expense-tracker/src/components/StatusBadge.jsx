import React from 'react';
import { Chip } from '@mui/material';
import {
  CheckCircle as ApprovedIcon,
  Schedule as PendingIcon,
  Cancel as RejectedIcon,
  Edit as DraftIcon
} from '@mui/icons-material';

/**
 * StatusBadge Component using Material-UI Chip
 * 
 * Displays expense status with color-coded badges
 * 
 * Status Colors:
 * - Approved: Green
 * - Waiting Approval: Orange  
 * - Rejected: Red
 * - Draft: Gray
 */
const StatusBadge = ({ status, size = 'medium' }) => {
  // Define status configurations
  const statusConfig = {
    'APPROVED': {
      color: 'success',
      icon: <ApprovedIcon />,
      variant: 'filled'
    },
    'Approved': {
      color: 'success',
      icon: <ApprovedIcon />,
      variant: 'filled'
    },
    'SUBMITTED': {
      color: 'warning', 
      icon: <PendingIcon />,
      variant: 'filled'
    },
    'Waiting Approval': {
      color: 'warning', 
      icon: <PendingIcon />,
      variant: 'filled'
    },
    'REJECTED': {
      color: 'error',
      icon: <RejectedIcon />,
      variant: 'filled'
    },
    'Rejected': {
      color: 'error',
      icon: <RejectedIcon />,
      variant: 'filled'
    },
    'DRAFT': {
      color: 'default',
      icon: <DraftIcon />,
      variant: 'outlined'
    },
    'Draft': {
      color: 'default',
      icon: <DraftIcon />,
      variant: 'outlined'
    }
  };

  // Get configuration for current status
  const config = statusConfig[status] || statusConfig['Draft'];

  return (
    <Chip
      label={status}
      color={config.color}
      variant={config.variant}
      size={size}
      icon={config.icon}
      sx={{
        fontWeight: 500,
        '& .MuiChip-icon': {
          fontSize: size === 'small' ? '0.875rem' : '1rem'
        }
      }}
    />
  );
};

export default StatusBadge;