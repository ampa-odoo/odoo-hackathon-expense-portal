import React from 'react';
import {
  Table as MuiTable,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Box,
  Typography,
  Chip,
  IconButton,
  Tooltip
} from '@mui/material';

const Table = ({ 
  columns, 
  data, 
  title, 
  emptyMessage = "No data available",
  onRowClick,
  sx = {}
}) => {
  const renderCellContent = (value, column, row) => {
    // Handle different cell types
    if (column.render) {
      return column.render(value, row);
    }
    
    if (column.type === 'status') {
      const color = value === 'active' ? 'success' : 
                   value === 'inactive' ? 'error' : 'default';
      return (
        <Chip 
          label={value} 
          color={color} 
          size="small"
          sx={{ textTransform: 'capitalize' }}
        />
      );
    }
    
    if (column.type === 'currency') {
      return `$${parseFloat(value).toLocaleString()}`;
    }
    
    if (column.type === 'percentage') {
      return `${value}%`;
    }
    
    if (column.type === 'date') {
      return new Date(value).toLocaleDateString();
    }
    
    if (column.type === 'boolean') {
      return (
        <Chip 
          label={value ? 'Yes' : 'No'} 
          color={value ? 'success' : 'default'} 
          size="small"
        />
      );
    }
    
    return value || '-';
  };

  if (!data || data.length === 0) {
    return (
      <Paper sx={{ p: 3, textAlign: 'center', ...sx }}>
        {title && (
          <Typography variant="h6" gutterBottom>
            {title}
          </Typography>
        )}
        <Typography color="text.secondary">
          {emptyMessage}
        </Typography>
      </Paper>
    );
  }

  return (
    <Paper sx={{ width: '100%', ...sx }}>
      {title && (
        <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
          <Typography variant="h6">
            {title}
          </Typography>
        </Box>
      )}
      
      <TableContainer>
        <MuiTable stickyHeader>
          <TableHead>
            <TableRow>
              {columns.map((column) => (
                <TableCell
                  key={column.id}
                  align={column.align || 'left'}
                  sx={{
                    fontWeight: 600,
                    backgroundColor: 'grey.50',
                    minWidth: column.minWidth,
                    width: column.width,
                    ...column.headerSx
                  }}
                >
                  {column.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          
          <TableBody>
            {data.map((row, rowIndex) => (
              <TableRow
                key={row.id || rowIndex}
                hover
                onClick={() => onRowClick && onRowClick(row)}
                sx={{
                  cursor: onRowClick ? 'pointer' : 'default',
                  '&:hover': onRowClick ? { backgroundColor: 'action.hover' } : {}
                }}
              >
                {columns.map((column) => {
                  const value = row[column.id];
                  return (
                    <TableCell
                      key={column.id}
                      align={column.align || 'left'}
                      sx={column.cellSx}
                    >
                      {renderCellContent(value, column, row)}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </MuiTable>
      </TableContainer>
    </Paper>
  );
};

export default Table;