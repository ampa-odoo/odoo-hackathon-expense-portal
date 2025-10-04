import { useContext } from 'react';
import ExpenseContext from '../contexts/ExpenseContext';

// Custom hook to use expense context
export function useExpense() {
  const context = useContext(ExpenseContext);
  if (!context) {
    throw new Error('useExpense must be used within an ExpenseProvider');
  }
  return context;
}

export default useExpense;