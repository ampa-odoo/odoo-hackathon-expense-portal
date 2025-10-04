import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AuthProvider } from './contexts/AuthContext';
import { useAuth } from './hooks/useAuth';

// Pages
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import SetPasswordPage from './pages/SetPasswordPage';
import AdminDashboard from './pages/AdminDashboard';
import ManagerDashboard from './pages/manager/Dashboard';
import ExpenseApprovals from './pages/manager/ExpenseApprovals';
import EmployeeDashboard from './pages/employee/EmployeeDashboard';
import UnauthorizedPage from './pages/UnauthorizedPage';

// Components
import ProtectedRoute from './components/common/ProtectedRoute';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

// Route component that handles role-based redirection
const RoleBasedRedirect = () => {
  const { user, isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  switch (user?.role) {
    case 'ADMIN':
    case 'admin':
      return <Navigate to="/admin/dashboard" replace />;
    case 'MANAGER':
    case 'manager':
      return <Navigate to="/manager/approvals" replace />;
    case 'EMPLOYEE':
    case 'employee':
      return <Navigate to="/employee/dashboard" replace />;
    default:
      return <Navigate to="/login" replace />;
  }
};

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          <div className="app">
            <Routes>
              {/* Public routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="/set-password" element={<SetPasswordPage />} />
              <Route path="/unauthorized" element={<UnauthorizedPage />} />
              
              {/* Default route - redirects based on role */}
              <Route path="/" element={<RoleBasedRedirect />} />
              
              {/* Admin routes */}
              <Route 
                path="/admin/dashboard" 
                element={
                  <ProtectedRoute requiredRole="admin">
                    <AdminDashboard />
                  </ProtectedRoute>
                } 
              />
              
              {/* Manager routes */}
              <Route 
                path="/manager/dashboard" 
                element={
                  <ProtectedRoute requiredRole="manager">
                    <ManagerDashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/manager/approvals" 
                element={
                  <ProtectedRoute requiredRole="manager">
                    <ExpenseApprovals />
                  </ProtectedRoute>
                } 
              />
              
              {/* Employee routes */}
              <Route 
                path="/employee/dashboard" 
                element={
                  <ProtectedRoute requiredRole="employee">
                    <EmployeeDashboard />
                  </ProtectedRoute>
                } 
              />
              
              {/* Catch all - redirect to role-based dashboard */}
              <Route path="*" element={<RoleBasedRedirect />} />
            </Routes>
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App
