import React, { createContext, useReducer, useEffect } from 'react';
import { mockExpenses, mockCurrencies, mockExchangeRates } from '../utils/mockData';

// Expense Context
const ExpenseContext = createContext();

// Action types
const EXPENSE_ACTIONS = {
  LOAD_EXPENSES: 'LOAD_EXPENSES',
  ADD_EXPENSE: 'ADD_EXPENSE',
  UPDATE_EXPENSE: 'UPDATE_EXPENSE',
  DELETE_EXPENSE: 'DELETE_EXPENSE',
  APPROVE_EXPENSE: 'APPROVE_EXPENSE',
  REJECT_EXPENSE: 'REJECT_EXPENSE',
  ADD_COMMENT: 'ADD_COMMENT',
  SET_CURRENCIES: 'SET_CURRENCIES',
  SET_EXCHANGE_RATES: 'SET_EXCHANGE_RATES',
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  SHOW_NOTIFICATION: 'SHOW_NOTIFICATION',
  HIDE_NOTIFICATION: 'HIDE_NOTIFICATION'
};

// Initial state
const initialState = {
  expenses: [],
  currencies: [],
  exchangeRates: {},
  loading: false,
  error: null,
  notification: null,
  filters: {
    status: 'all',
    category: 'all',
    dateRange: 'all'
  }
};

// Expense reducer
function expenseReducer(state, action) {
  switch (action.type) {
    case EXPENSE_ACTIONS.LOAD_EXPENSES:
      return {
        ...state,
        expenses: action.payload,
        loading: false
      };

    case EXPENSE_ACTIONS.ADD_EXPENSE: {
      const newExpense = {
        ...action.payload,
        id: Date.now(),
        status: 'Waiting Approval',
        submittedAt: new Date().toISOString(),
        approvers: action.payload.approvers || [],
        comments: []
      };
      const updatedExpenses = [...state.expenses, newExpense];
      // Save to localStorage
      localStorage.setItem('expenses', JSON.stringify(updatedExpenses));
      return {
        ...state,
        expenses: updatedExpenses
      };
    }

    case EXPENSE_ACTIONS.UPDATE_EXPENSE: {
      const updated = state.expenses.map(expense =>
        expense.id === action.payload.id
          ? { ...expense, ...action.payload.updates }
          : expense
      );
      localStorage.setItem('expenses', JSON.stringify(updated));
      return {
        ...state,
        expenses: updated
      };
    }

    case EXPENSE_ACTIONS.DELETE_EXPENSE: {
      const filtered = state.expenses.filter(expense => expense.id !== action.payload);
      localStorage.setItem('expenses', JSON.stringify(filtered));
      return {
        ...state,
        expenses: filtered
      };
    }

    case EXPENSE_ACTIONS.APPROVE_EXPENSE: {
      const approvedExpenses = state.expenses.map(expense => {
        if (expense.id === action.payload.expenseId) {
          const updatedApprovers = expense.approvers.map(approver =>
            approver.name === action.payload.approverName
              ? { ...approver, status: 'Approved', approvedAt: new Date().toISOString() }
              : approver
          );
          
          // Check if all required approvers have approved
          const allApproved = updatedApprovers.every(approver => approver.status === 'Approved');
          const newStatus = allApproved ? 'Approved' : 'Waiting Approval';
          
          return {
            ...expense,
            approvers: updatedApprovers,
            status: newStatus,
            ...(allApproved && { approvedAt: new Date().toISOString() })
          };
        }
        return expense;
      });
      localStorage.setItem('expenses', JSON.stringify(approvedExpenses));
      return {
        ...state,
        expenses: approvedExpenses
      };
    }

    case EXPENSE_ACTIONS.REJECT_EXPENSE: {
      const rejectedExpenses = state.expenses.map(expense =>
        expense.id === action.payload.expenseId
          ? {
              ...expense,
              status: 'Rejected',
              rejectedAt: new Date().toISOString(),
              rejectedBy: action.payload.rejectedBy,
              rejectionReason: action.payload.reason
            }
          : expense
      );
      localStorage.setItem('expenses', JSON.stringify(rejectedExpenses));
      return {
        ...state,
        expenses: rejectedExpenses
      };
    }

    case EXPENSE_ACTIONS.ADD_COMMENT: {
      const commentedExpenses = state.expenses.map(expense =>
        expense.id === action.payload.expenseId
          ? {
              ...expense,
              comments: [
                ...expense.comments,
                {
                  id: Date.now(),
                  author: action.payload.author,
                  text: action.payload.text,
                  timestamp: new Date().toISOString()
                }
              ]
            }
          : expense
      );
      localStorage.setItem('expenses', JSON.stringify(commentedExpenses));
      return {
        ...state,
        expenses: commentedExpenses
      };
    }

    case EXPENSE_ACTIONS.SET_CURRENCIES:
      return {
        ...state,
        currencies: action.payload
      };

    case EXPENSE_ACTIONS.SET_EXCHANGE_RATES:
      return {
        ...state,
        exchangeRates: action.payload
      };

    case EXPENSE_ACTIONS.SET_LOADING:
      return {
        ...state,
        loading: action.payload
      };

    case EXPENSE_ACTIONS.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        loading: false
      };

    case EXPENSE_ACTIONS.SHOW_NOTIFICATION:
      return {
        ...state,
        notification: action.payload
      };

    case EXPENSE_ACTIONS.HIDE_NOTIFICATION:
      return {
        ...state,
        notification: null
      };

    default:
      return state;
  }
}

// Expense Provider Component
export function ExpenseProvider({ children }) {
  const [state, dispatch] = useReducer(expenseReducer, initialState);

  // Load initial data
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    dispatch({ type: EXPENSE_ACTIONS.SET_LOADING, payload: true });
    
    try {
      // Load expenses from localStorage or use mock data
      const savedExpenses = localStorage.getItem('expenses');
      const expenses = savedExpenses ? JSON.parse(savedExpenses) : mockExpenses;
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      dispatch({ type: EXPENSE_ACTIONS.LOAD_EXPENSES, payload: expenses });
      dispatch({ type: EXPENSE_ACTIONS.SET_CURRENCIES, payload: mockCurrencies });
      dispatch({ type: EXPENSE_ACTIONS.SET_EXCHANGE_RATES, payload: mockExchangeRates });
      
    } catch {
      dispatch({ type: EXPENSE_ACTIONS.SET_ERROR, payload: 'Failed to load expenses' });
    }
  };

  // Action creators
  const addExpense = (expenseData) => {
    dispatch({ type: EXPENSE_ACTIONS.ADD_EXPENSE, payload: expenseData });
    showNotification('Expense submitted successfully!', 'success');
  };

  const updateExpense = (id, updates) => {
    dispatch({ type: EXPENSE_ACTIONS.UPDATE_EXPENSE, payload: { id, updates } });
    showNotification('Expense updated successfully!', 'success');
  };

  const deleteExpense = (id) => {
    dispatch({ type: EXPENSE_ACTIONS.DELETE_EXPENSE, payload: id });
    showNotification('Expense deleted successfully!', 'success');
  };

  const approveExpense = (expenseId, approverName) => {
    dispatch({ 
      type: EXPENSE_ACTIONS.APPROVE_EXPENSE, 
      payload: { expenseId, approverName } 
    });
    showNotification('Expense approved successfully!', 'success');
  };

  const rejectExpense = (expenseId, rejectedBy, reason) => {
    dispatch({ 
      type: EXPENSE_ACTIONS.REJECT_EXPENSE, 
      payload: { expenseId, rejectedBy, reason } 
    });
    showNotification('Expense rejected', 'warning');
  };

  const addComment = (expenseId, author, text) => {
    dispatch({ 
      type: EXPENSE_ACTIONS.ADD_COMMENT, 
      payload: { expenseId, author, text } 
    });
    showNotification('Comment added', 'info');
  };

  const showNotification = (message, type = 'info') => {
    dispatch({ 
      type: EXPENSE_ACTIONS.SHOW_NOTIFICATION, 
      payload: { message, type, id: Date.now() } 
    });
    
    // Auto-hide notification after 3 seconds
    setTimeout(() => {
      dispatch({ type: EXPENSE_ACTIONS.HIDE_NOTIFICATION });
    }, 3000);
  };

  // Computed values
  const getExpensesByUser = (userId) => {
    return state.expenses.filter(expense => expense.employeeId === userId);
  };

  const getPendingApprovals = (approverId) => {
    return state.expenses.filter(expense => 
      expense.status === 'Waiting Approval' &&
      expense.approvers.some(approver => 
        approver.name === approverId && approver.status === 'Pending'
      )
    );
  };

  const getExpenseStats = () => {
    const total = state.expenses.length;
    const approved = state.expenses.filter(e => e.status === 'Approved').length;
    const pending = state.expenses.filter(e => e.status === 'Waiting Approval').length;
    const rejected = state.expenses.filter(e => e.status === 'Rejected').length;
    
    const totalAmount = state.expenses.reduce((sum, expense) => sum + expense.convertedAmount, 0);
    const approvedAmount = state.expenses
      .filter(e => e.status === 'Approved')
      .reduce((sum, expense) => sum + expense.convertedAmount, 0);
    
    return {
      total,
      approved,
      pending,
      rejected,
      totalAmount,
      approvedAmount
    };
  };

  const contextValue = {
    // State
    ...state,
    
    // Actions
    addExpense,
    updateExpense,
    deleteExpense,
    approveExpense,
    rejectExpense,
    addComment,
    showNotification,
    
    // Computed values
    getExpensesByUser,
    getPendingApprovals,
    getExpenseStats
  };

  return (
    <ExpenseContext.Provider value={contextValue}>
      {children}
    </ExpenseContext.Provider>
  );
}

export default ExpenseContext;