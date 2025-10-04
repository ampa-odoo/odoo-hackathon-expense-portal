import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Avatar,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Chip,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Divider,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  CheckCircle as CheckIcon,
  Cancel as RejectIcon,
  Schedule as PendingIcon,
  Person as PersonIcon,
  Comment as CommentIcon,
  Assignment as RoleIcon
} from '@mui/icons-material';

// Status icons mapping
const getStatusIcon = (status) => {
  switch (status) {
    case 'Approved':
      return <CheckIcon color="success" />;
    case 'Rejected':
      return <RejectIcon color="error" />;
    case 'Pending':
      return <PendingIcon color="warning" />;
    default:
      return <PendingIcon color="disabled" />;
  }
};

// Status colors mapping
const getStatusColor = (status) => {
  switch (status) {
    case 'Approved':
      return 'success';
    case 'Rejected':
      return 'error';
    case 'Pending':
      return 'warning';
    default:
      return 'default';
  }
};

/**
 * MultiLevelFlow Component
 * Visualizes the multi-level approval workflow for expenses
 */
const MultiLevelFlow = ({ expense, onCommentClick, compact = false }) => {
  if (!expense || !expense.approvers) {
    return (
      <Card elevation={1}>
        <CardContent>
          <Typography variant="body2" color="text.secondary">
            No approval workflow available
          </Typography>
        </CardContent>
      </Card>
    );
  }

  const { approvers } = expense;
  const activeStep = approvers.findIndex(approver => approver.status === 'Pending');
  const completedSteps = approvers.filter(approver => approver.status === 'Approved').length;
  const rejectedSteps = approvers.filter(approver => approver.status === 'Rejected').length;

  // Determine overall status
  const overallStatus = rejectedSteps > 0 ? 'Rejected' : 
                       activeStep === -1 ? 'Approved' : 'Pending';

  if (compact) {
    return (
      <Card elevation={1}>
        <CardContent sx={{ pb: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" component="div">
              Approval Status
            </Typography>
            <Chip 
              label={overallStatus} 
              color={getStatusColor(overallStatus)}
              size="small"
            />
          </Box>
          
          <List dense>
            {approvers.map((approver, index) => (
              <React.Fragment key={index}>
                <ListItem sx={{ px: 0 }}>
                  <ListItemAvatar>
                    <Avatar sx={{ 
                      bgcolor: getStatusColor(approver.status) + '.light',
                      height: 32
                    }}>
                      {getStatusIcon(approver.status)}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="body2" fontWeight="medium" component="div">
                          {approver.name}
                        </Typography>
                        <Chip 
                          label={approver.role} 
                          size="small" 
                          variant="outlined"
                          sx={{ height: 20, fontSize: '0.7rem' }}
                        />
                      </Box>
                    }
                    secondary={
                      <Typography variant="caption" color="text.secondary" component="div">
                        {approver.status}
                        {approver.timestamp && ` • ${new Date(approver.timestamp).toLocaleDateString()}`}
                      </Typography>
                    }
                    primaryTypographyProps={{ component: 'div' }}
                    secondaryTypographyProps={{ component: 'div' }}
                  />
                  {approver.comment && (
                    <Tooltip title="View comment">
                      <IconButton 
                        size="small"
                      >
                        <CommentIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
                </ListItem>
                {index < approvers.length - 1 && <Divider variant="inset" component="li" />}
              </React.Fragment>
            ))}
          </List>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card elevation={2}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h6" component="div">
            Approval Workflow
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            <Chip 
              label={`${completedSteps}/${approvers.length} Approved`} 
              color={overallStatus === 'Approved' ? 'success' : 'default'}
              size="small"
            />
            <Chip 
              label={overallStatus} 
              color={getStatusColor(overallStatus)}
            />
          </Box>
        </Box>

        <Stepper activeStep={activeStep} orientation="vertical">
          {approvers.map((approver, index) => (
            <Step key={index} completed={approver.status === 'Approved'}>
              <StepLabel
                error={approver.status === 'Rejected'}
                icon={
                  <Avatar sx={{ 
                    bgcolor: getStatusColor(approver.status) + '.light',
                    width: 40,
                    height: 40
                  }}>
                    {approver.status === 'Approved' || approver.status === 'Rejected' 
                      ? getStatusIcon(approver.status)
                      : <PersonIcon />
                    }
                  </Avatar>
                }
              >
                <Box sx={{ ml: 2 }}>
                  <Typography variant="body1" fontWeight="medium">
                    {approver.name}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', mt: 0.5 }}>
                    <Chip 
                      icon={<RoleIcon />}
                      label={approver.role} 
                      size="small" 
                      variant="outlined"
                      sx={{ height: 24 }}
                    />
                    <Chip 
                      label={approver.status} 
                      color={getStatusColor(approver.status)}
                      size="small"
                      sx={{ height: 24 }}
                    />
                  </Box>
                </Box>
              </StepLabel>
              
              <StepContent>
                <Box sx={{ mt: 1, mb: 2 }}>
                  {approver.timestamp && (
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      {approver.status === 'Approved' ? 'Approved on: ' : 
                       approver.status === 'Rejected' ? 'Rejected on: ' : 
                       'Pending since: '}
                      {new Date(approver.timestamp).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </Typography>
                  )}
                  
                  {approver.comment && (
                    <Card variant="outlined" sx={{ mt: 1, bgcolor: 'grey.50' }}>
                      <CardContent sx={{ py: 1.5 }}>
                        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                          <CommentIcon color="action" fontSize="small" sx={{ mt: 0.5 }} />
                          <Box>
                            <Typography variant="body2" fontWeight="medium" gutterBottom>
                              Comment:
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {approver.comment}
                            </Typography>
                          </Box>
                        </Box>
                      </CardContent>
                    </Card>
                  )}
                  
                  {approver.status === 'Pending' && (
                    <Typography variant="body2" color="warning.main" sx={{ mt: 1 }}>
                      ⏱️ Waiting for approval
                    </Typography>
                  )}
                </Box>
              </StepContent>
            </Step>
          ))}
        </Stepper>

        {/* Summary */}
        <Box sx={{ mt: 3, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
          <Typography variant="body2" fontWeight="medium" gutterBottom>
            Workflow Summary
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Total Steps: {approvers.length}
            </Typography>
            <Typography variant="body2" color="success.main">
              Completed: {completedSteps}
            </Typography>
            {rejectedSteps > 0 && (
              <Typography variant="body2" color="error.main">
                Rejected: {rejectedSteps}
              </Typography>
            )}
            <Typography variant="body2" color="warning.main">
              Pending: {approvers.length - completedSteps - rejectedSteps}
            </Typography>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default MultiLevelFlow;