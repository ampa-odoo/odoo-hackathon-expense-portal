import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Typography,
  Box,
  Divider,
  Chip,
  IconButton,
  Tooltip,
  Paper,
  InputAdornment
} from '@mui/material';
import {
  Send as SendIcon,
  Comment as CommentIcon,
  Person as PersonIcon,
  CheckCircle as ApproveIcon,
  Cancel as RejectIcon,
  Close as CloseIcon
} from '@mui/icons-material';

// Import hooks
import { useExpense } from '../hooks/useExpense';

/**
 * CommentsModal Component
 * Modal for viewing and adding comments to expense approvals
 */
const CommentsModal = ({ 
  open, 
  onClose, 
  expense, 
  currentUser = { id: 2, name: "Manager Smith" }
}) => {
  const { addComment } = useExpense();
  const [newComment, setNewComment] = useState('');

  // Get all comments from the expense
  const allComments = expense?.comments || [];
  
  // Get approval chain comments
  const approvalComments = expense?.approvers?.filter(approver => approver.comment).map(approver => ({
    id: `approval-${approver.name}`,
    author: approver.name,
    text: approver.comment,
    timestamp: approver.timestamp || new Date().toISOString(),
    type: approver.status === 'Approved' ? 'approval' : 'rejection',
    role: approver.role
  })) || [];

  // Combine and sort all comments by timestamp
  const combinedComments = [...allComments, ...approvalComments]
    .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

  // Handle adding new comment
  const handleAddComment = () => {
    if (!newComment.trim() || !expense) return;

    const comment = {
      author: currentUser.name,
      text: newComment.trim(),
      timestamp: new Date().toISOString(),
      type: 'general'
    };

    addComment(expense.id, comment);
    setNewComment('');
  };

  // Handle key press in comment input
  const handleKeyPress = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleAddComment();
    }
  };

  // Get comment type icon
  const getCommentIcon = (type) => {
    switch (type) {
      case 'approval':
        return <ApproveIcon color="success" />;
      case 'rejection':
        return <RejectIcon color="error" />;
      default:
        return <CommentIcon color="primary" />;
    }
  };

  // Get comment type color
  const getCommentColor = (type) => {
    switch (type) {
      case 'approval':
        return 'success.light';
      case 'rejection':
        return 'error.light';
      default:
        return 'primary.light';
    }
  };

  if (!expense) {
    return null;
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h6" component="div">
            Comments & Approval History
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {expense.title}
          </Typography>
        </Box>
        <IconButton onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={{ p: 0, maxHeight: '60vh' }}>
        {combinedComments.length === 0 ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <CommentIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No comments yet
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Be the first to add a comment or note about this expense
            </Typography>
          </Box>
        ) : (
          <List sx={{ p: 0 }}>
            {combinedComments.map((comment, index) => (
              <React.Fragment key={comment.id || index}>
                <ListItem alignItems="flex-start" sx={{ px: 3, py: 2 }}>
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: getCommentColor(comment.type) }}>
                      {getCommentIcon(comment.type)}
                    </Avatar>
                  </ListItemAvatar>
                  
                  <ListItemText
                    primaryTypographyProps={{ component: 'div' }}
                    secondaryTypographyProps={{ component: 'div' }}
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <Typography variant="body1" fontWeight="medium">
                          {comment.author}
                        </Typography>
                        
                        {comment.role && (
                          <Chip 
                            label={comment.role} 
                            size="small" 
                            variant="outlined"
                            sx={{ height: 20, fontSize: '0.7rem' }}
                          />
                        )}
                        
                        {comment.type !== 'general' && (
                          <Chip 
                            label={comment.type === 'approval' ? 'Approved' : 'Rejected'}
                            color={comment.type === 'approval' ? 'success' : 'error'}
                            size="small"
                            sx={{ height: 20, fontSize: '0.7rem' }}
                          />
                        )}
                        
                        <Typography variant="caption" color="text.secondary">
                          {new Date(comment.timestamp).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </Typography>
                      </Box>
                    }
                    secondary={
                      <Paper 
                        variant="outlined" 
                        sx={{ 
                          p: 2, 
                          mt: 1,
                          bgcolor: comment.type !== 'general' ? getCommentColor(comment.type) : 'background.paper',
                          borderColor: comment.type !== 'general' ? getCommentColor(comment.type) : 'divider'
                        }}
                      >
                        <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                          {comment.text}
                        </Typography>
                      </Paper>
                    }
                  />
                </ListItem>
                
                {index < combinedComments.length - 1 && (
                  <Divider variant="inset" component="li" sx={{ ml: 7 }} />
                )}
              </React.Fragment>
            ))}
          </List>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 3, display: 'block' }}>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-end' }}>
          <Avatar sx={{ bgcolor: 'primary.light', mb: 1 }}>
            <PersonIcon />
          </Avatar>
          
          <TextField
            fullWidth
            multiline
            maxRows={4}
            placeholder="Add a comment..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            onKeyPress={handleKeyPress}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <Tooltip title="Send (Enter)">
                    <IconButton
                      onClick={handleAddComment}
                      disabled={!newComment.trim()}
                      color="primary"
                    >
                      <SendIcon />
                    </IconButton>
                  </Tooltip>
                </InputAdornment>
              ),
            }}
            helperText="Press Enter to send, Shift+Enter for new line"
          />
        </Box>
        
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 3 }}>
          <Button onClick={onClose}>
            Close
          </Button>
          <Button
            variant="contained"
            onClick={handleAddComment}
            disabled={!newComment.trim()}
            startIcon={<SendIcon />}
          >
            Add Comment
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
};

export default CommentsModal;