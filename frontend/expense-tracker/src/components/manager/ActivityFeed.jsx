import React from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Typography,
  Box,
  Chip,
  IconButton,
  Divider
} from '@mui/material';
import {
  CheckCircle as CheckCircleIcon,
  Schedule as ScheduleIcon,
  Warning as WarningIcon,
  Person as PersonIcon,
  Assignment as AssignmentIcon,
  EventBusy as EventBusyIcon,
  TrendingUp as TrendingUpIcon,
  Comment as CommentIcon,
  Flag as FlagIcon,
  MoreVert as MoreVertIcon
} from '@mui/icons-material';
import { formatActivityTime } from '../../data/mockActivities';

/**
 * ActivityFeed Component
 * 
 * Displays a chronological list of activities and notifications
 * with icons, timestamps, and priority indicators.
 * 
 * @param {Object} props
 * @param {Array} props.activities - Array of activity objects
 * @param {string} props.title - Feed title
 * @param {number} props.maxItems - Maximum number of items to display
 * @param {boolean} props.showAll - Show all activities or limit to maxItems
 */
const ActivityFeed = ({
  activities = [],
  title = "Recent Activities",
  maxItems = 10,
  showAll = false
}) => {
  // Icon mapping for different activity types
  const getActivityIcon = (type) => {
    const iconMap = {
      task_completed: CheckCircleIcon,
      task_assigned: AssignmentIcon,
      task_overdue: WarningIcon,
      project_milestone: FlagIcon,
      project_status: TrendingUpIcon,
      leave_request: EventBusyIcon,
      leave_approved: CheckCircleIcon,
      leave_rejected: WarningIcon,
      employee_joined: PersonIcon,
      deadline_reminder: ScheduleIcon,
      comment_added: CommentIcon,
      default: AssignmentIcon
    };
    
    return iconMap[type] || iconMap.default;
  };

  // Color mapping for different activity types
  const getActivityColor = (activity) => {
    const colorMap = {
      task_completed: 'success',
      task_assigned: 'info',
      task_overdue: 'error',
      project_milestone: 'primary',
      project_status: 'success',
      leave_request: 'warning',
      leave_approved: 'success',
      leave_rejected: 'error',
      employee_joined: 'info',
      deadline_reminder: 'warning',
      comment_added: 'default'
    };
    
    return activity.color || colorMap[activity.type] || 'default';
  };

  // Priority chip color mapping
  const getPriorityColor = (priority) => {
    const priorityColors = {
      critical: 'error',
      high: 'warning',
      normal: 'default',
      low: 'info'
    };
    
    return priorityColors[priority] || 'default';
  };

  const displayActivities = showAll ? activities : activities.slice(0, maxItems);

  return (
    <Card elevation={2} sx={{ height: '100%' }}>
      <CardHeader
        title={
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography variant="h6" component="div">
              {title}
            </Typography>
            <IconButton size="small">
              <MoreVertIcon />
            </IconButton>
          </Box>
        }
        sx={{ pb: 1 }}
      />
      
      <CardContent sx={{ pt: 0, maxHeight: 500, overflow: 'auto' }}>
        {displayActivities.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography variant="body2" color="text.secondary">
              No recent activities
            </Typography>
          </Box>
        ) : (
          <List disablePadding>
            {displayActivities.map((activity, index) => {
              const IconComponent = getActivityIcon(activity.type);
              const activityColor = getActivityColor(activity);
              
              return (
                <React.Fragment key={activity.id}>
                  <ListItem
                    sx={{
                      px: 0,
                      alignItems: 'flex-start',
                      '&:hover': {
                        backgroundColor: 'action.hover',
                        borderRadius: 1
                      }
                    }}
                  >
                    <ListItemAvatar>
                      <Avatar
                        sx={{
                          bgcolor: `${activityColor}.light`,
                          color: `${activityColor}.main`,
                          width: 40,
                          height: 40
                        }}
                      >
                        <IconComponent fontSize="small" />
                      </Avatar>
                    </ListItemAvatar>
                    
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                          <Typography variant="body2" fontWeight="medium">
                            {activity.title}
                          </Typography>
                          {activity.priority && activity.priority !== 'normal' && (
                            <Chip
                              label={activity.priority}
                              size="small"
                              color={getPriorityColor(activity.priority)}
                              variant="outlined"
                              sx={{ fontSize: '0.7rem', height: 20 }}
                            />
                          )}
                        </Box>
                      }
                      secondary={
                        <Box>
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                            {activity.description}
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Typography variant="caption" color="text.secondary">
                              by {activity.actorName}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {formatActivityTime(activity.timestamp)}
                            </Typography>
                          </Box>
                        </Box>
                      }
                      primaryTypographyProps={{ component: 'div' }}
                      secondaryTypographyProps={{ component: 'div' }}
                    />
                  </ListItem>
                  
                  {index < displayActivities.length - 1 && (
                    <Divider variant="inset" component="li" sx={{ ml: 7 }} />
                  )}
                </React.Fragment>
              );
            })}
          </List>
        )}
        
        {!showAll && activities.length > maxItems && (
          <Box sx={{ textAlign: 'center', mt: 2 }}>
            <Typography variant="body2" color="primary" sx={{ cursor: 'pointer' }}>
              View all activities ({activities.length})
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default ActivityFeed;