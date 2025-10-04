import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Box
} from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';

/**
 * Reusable Modal Component using Material-UI Dialog
 * 
 * Features:
 * - Material-UI Dialog component
 * - Backdrop blur effect
 * - Centered positioning
 * - Smooth transitions
 * - Responsive design
 * - Click outside to close
 * - ESC key to close
 */
const Modal = ({ 
  isOpen, 
  onClose, 
  title, 
  children, 
  maxWidth = 'md',
  showCloseButton = true 
}) => {
  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      maxWidth={maxWidth}
      fullWidth
      sx={{
        '& .MuiDialog-paper': {
          borderRadius: 2,
          m: 2
        },
        '& .MuiBackdrop-root': {
          backdropFilter: 'blur(4px)',
          backgroundColor: 'rgba(0, 0, 0, 0.5)'
        }
      }}
    >
      {/* Modal Header */}
      {(title || showCloseButton) && (
        <DialogTitle sx={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          pb: 2
        }}>
          {title && (
            <Box component="span" sx={{ fontWeight: 600, fontSize: '1.25rem' }}>
              {title}
            </Box>
          )}
          
          {showCloseButton && (
            <IconButton
              onClick={onClose}
              sx={{ 
                ml: 'auto',
                color: 'text.secondary',
                '&:hover': {
                  color: 'text.primary'
                }
              }}
              aria-label="Close modal"
            >
              <CloseIcon />
            </IconButton>
          )}
        </DialogTitle>
      )}
      
      {/* Modal Body */}
      <DialogContent sx={{ pt: title ? 0 : 3 }}>
        {children}
      </DialogContent>
    </Dialog>
  );
};

export default Modal;