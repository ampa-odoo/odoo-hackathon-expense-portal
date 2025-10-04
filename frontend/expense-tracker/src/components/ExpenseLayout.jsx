import React from 'react';
import { Box } from '@mui/material';
import ExpenseNavigation from './ExpenseNavigation';

/**
 * ExpenseLayout Component
 * Layout wrapper that includes navigation for expense management pages
 */
const ExpenseLayout = ({ children }) => {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <ExpenseNavigation />
      <Box sx={{ flexGrow: 1 }}>
        {children}
      </Box>
    </Box>
  );
};

export default ExpenseLayout;