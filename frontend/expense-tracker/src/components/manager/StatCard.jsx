import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Avatar,
  Chip
} from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon
} from '@mui/icons-material';

/**
 * StatCard Component
 * 
 * Reusable card component for displaying key metrics and statistics
 * with optional trend indicators and icons.
 * 
 * @param {Object} props
 * @param {string} props.title - Card title
 * @param {string|number} props.value - Main value to display
 * @param {string} props.subtitle - Optional subtitle
 * @param {React.Component} props.icon - Icon component
 * @param {string} props.color - Theme color (primary, secondary, success, error, warning, info)
 * @param {Object} props.trend - Trend data {value: number, direction: 'up'|'down', label: string}
 * @param {boolean} props.loading - Loading state
 * @param {function} props.onClick - Click handler
 */
const StatCard = ({
  title,
  value,
  subtitle,
  icon: IconComponent,
  color = 'primary',
  trend,
  loading = false,
  onClick
}) => {
  const getTrendColor = () => {
    if (!trend) return 'default';
    return trend.direction === 'up' ? 'success' : 'error';
  };

  const getTrendIcon = () => {
    if (!trend) return null;
    return trend.direction === 'up' ? <TrendingUpIcon /> : <TrendingDownIcon />;
  };

  return (
    <Card 
      elevation={2} 
      sx={{ 
        height: '100%',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
        '&:hover': onClick ? {
          transform: 'translateY(-2px)',
          boxShadow: 4
        } : {}
      }}
      onClick={onClick}
    >
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <Box sx={{ flex: 1 }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              {title}
            </Typography>
            
            {loading ? (
              <Box sx={{ display: 'flex', alignItems: 'center', height: 40 }}>
                <Typography variant="h4" color="text.disabled">
                  --
                </Typography>
              </Box>
            ) : (
              <Typography variant="h4" component="div" fontWeight="bold" sx={{ mb: 1 }}>
                {value}
              </Typography>
            )}
            
            {subtitle && (
              <Typography variant="body2" color="text.secondary">
                {subtitle}
              </Typography>
            )}
            
            {trend && !loading && (
              <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                <Chip
                  icon={getTrendIcon()}
                  label={trend.label}
                  size="small"
                  color={getTrendColor()}
                  variant="outlined"
                  sx={{ fontSize: '0.75rem' }}
                />
              </Box>
            )}
          </Box>
          
          {IconComponent && (
            <Avatar 
              sx={{ 
                bgcolor: `${color}.light`,
                color: `${color}.dark`,
                width: 48,
                height: 48
              }}
            >
              <IconComponent />
            </Avatar>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

export default StatCard;