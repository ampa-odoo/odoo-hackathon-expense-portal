import React, { useState } from 'react';
import { 
  Paper, 
  TextField, 
  Button, 
  Box, 
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Container,
  Card,
  CardContent,
  Divider,
  Grid,
  Avatar,
  IconButton,
  InputAdornment
} from '@mui/material';
import { 
  AccountBalance as ExpenseIcon,
  Person as PersonIcon,
  AdminPanelSettings as AdminIcon,
  SupervisorAccount as ManagerIcon,
  Visibility,
  VisibilityOff,
  Email as EmailIcon,
  Lock as LockIcon
} from '@mui/icons-material';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

const LoginPage = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role: 'employee'
  });
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleClickShowPassword = () => setShowPassword(!showPassword);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    const result = await login(formData.email, formData.password, formData.role);
    
    if (result.success) {
      // Redirect based on role
      switch (formData.role) {
        case 'admin':
          navigate('/admin/dashboard');
          break;
        case 'manager':
          navigate('/manager/dashboard');
          break;
        default:
          navigate('/employee/dashboard');
      }
    } else {
      setError(result.error);
    }
  };

  const getQuickLoginButtons = () => {
    const roles = [
      { 
        role: 'admin', 
        email: 'admin@company.com', 
        label: 'Admin Dashboard',
        description: 'Full system access',
        icon: <AdminIcon />,
        color: '#ef4444'
      },
      { 
        role: 'manager', 
        email: 'manager@company.com', 
        label: 'Manager Portal',
        description: 'Team management',
        icon: <ManagerIcon />,
        color: '#3b82f6'
      },
      { 
        role: 'employee', 
        email: 'employee@company.com', 
        label: 'Employee Portal',
        description: 'Personal expenses',
        icon: <PersonIcon />,
        color: '#10b981'
      }
    ];

    return roles.map(({ role, email, label, description, icon, color }) => (
      <Card 
        key={role}
        sx={{ 
          mb: 2, 
          cursor: 'pointer',
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
            borderColor: color
          },
          border: '1px solid rgba(0,0,0,0.05)',
          borderRadius: 2,
          overflow: 'hidden'
        }}
        onClick={() => handleLogin(email, 'demo', role)}
      >
        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ bgcolor: color, width: 48, height: 48 }}>
              {icon}
            </Avatar>
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="subtitle1" fontWeight={600}>
                {label}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {description}
              </Typography>
            </Box>
            <Typography variant="body2" color="primary" fontWeight={500}>
              Try Demo →
            </Typography>
          </Box>
        </CardContent>
      </Card>
    ));
  };

  const handleLogin = async (email, password, role) => {
    const result = await login(email, password, role);
    if (result.success) {
      switch (role) {
        case 'admin':
          navigate('/admin/dashboard');
          break;
        case 'manager':
          navigate('/manager/dashboard');
          break;
        default:
          navigate('/employee/dashboard');
      }
    }
  };

  return (
    <Box 
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: { xs: 1, sm: 2, md: 3 },
        position: 'relative',
        overflow: 'hidden',
        width: '100vw',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.05) 0%, transparent 50%)',
          pointerEvents: 'none'
        }
      }}
    >
      <Container maxWidth="xl" sx={{ width: '100%' }}>
        <Grid container spacing={4} alignItems="stretch" sx={{ minHeight: '100vh' }}>
          {/* Left side - Branding and Info */}
          <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
            <Box 
              sx={{ 
                color: 'white', 
                textAlign: { xs: 'center', sm: 'center', md: 'left' },
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                pr: { md: 2, lg: 4 },
                minHeight: { xs: '50vh', md: '100vh' }
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 4, justifyContent: { xs: 'center', sm: 'center', md: 'flex-start' } }}>
                <Avatar 
                  sx={{ 
                    bgcolor: 'rgba(255,255,255,0.15)', 
                    width: 64, 
                    height: 64, 
                    mr: 2,
                    backdropFilter: 'blur(10px)',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
                  }}
                >
                  <ExpenseIcon sx={{ fontSize: 36, color: 'white' }} />
                </Avatar>
                <Typography variant="h3" fontWeight={700} sx={{ letterSpacing: -0.5 }}>
                  ExpenseTracker
                </Typography>
              </Box>
              
              <Typography variant="h5" sx={{ mb: 3, opacity: 0.95, fontWeight: 500 }}>
                Streamline Your Business Expenses
              </Typography>
              
              <Typography variant="body1" sx={{ mb: 6, opacity: 0.85, maxWidth: 480, lineHeight: 1.7 }}>
                Manage, track, and approve expenses with our comprehensive role-based system. Built for teams that value efficiency and transparency.
              </Typography>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: '#22c55e', flexShrink: 0 }} />
                  <Typography variant="subtitle2" sx={{ fontWeight: 500 }}>Real-time expense tracking</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: '#3b82f6', flexShrink: 0 }} />
                  <Typography variant="subtitle2" sx={{ fontWeight: 500 }}>Multi-level approval workflow</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: '#eab308', flexShrink: 0 }} />
                  <Typography variant="subtitle2" sx={{ fontWeight: 500 }}>Comprehensive reporting dashboard</Typography>
                </Box>
              </Box>
            </Box>
          </Grid>

          {/* Right side - Login Form */}
          <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
            <Paper 
              elevation={0}
              sx={{ 
                p: { xs: 3, sm: 4, md: 4, lg: 5 }, 
                borderRadius: 4,
                background: 'rgba(255, 255, 255, 0.97)',
                backdropFilter: 'blur(12px)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                minHeight: { xs: '50vh', md: '100vh' }
              }}
            >
              <Box sx={{ textAlign: 'center', mb: 4 }}>
                <Typography variant="h4" fontWeight={600} color="primary" gutterBottom>
                  Welcome Back
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 300, mx: 'auto' }}>
                  Sign in to access your personalized dashboard
                </Typography>
              </Box>
              
              {error && (
                <Alert 
                  severity="error" 
                  sx={{ 
                    mb: 3, 
                    borderRadius: 2,
                    bgcolor: 'rgba(239,68,68,0.05)',
                    border: '1px solid rgba(239,68,68,0.2)'
                  }}
                >
                  {error}
                </Alert>
              )}
              
              <Box component="form" onSubmit={handleSubmit} sx={{ flexGrow: 1 }}>
                <TextField
                  fullWidth
                  label="Email Address"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  margin="normal"
                  required
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <EmailIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    mb: 2,
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                    },
                  }}
                />
                <TextField
                  fullWidth
                  label="Password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={handleChange}
                  margin="normal"
                  required
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockIcon color="action" />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label="toggle password visibility"
                          onClick={handleClickShowPassword}
                          edge="end"
                          size="small"
                        >
                          {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    mb: 2,
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                    },
                  }}
                />
                <FormControl fullWidth margin="normal" sx={{ mb: 3 }}>
                  <InputLabel id="role-label">Role</InputLabel>
                  <Select
                    labelId="role-label"
                    name="role"
                    value={formData.role}
                    label="Role"
                    onChange={handleChange}
                    sx={{
                      borderRadius: 2,
                    }}
                  >
                    <MenuItem value="employee">Employee</MenuItem>
                    <MenuItem value="manager">Manager</MenuItem>
                    <MenuItem value="admin">Admin</MenuItem>
                  </Select>
                </FormControl>
                
                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  size="large"
                  sx={{ 
                    mt: 1, 
                    mb: 3,
                    borderRadius: 2,
                    py: 1.5,
                    fontWeight: 600,
                    background: 'linear-gradient(45deg, #6366f1 30%, #a855f7 90%)',
                    boxShadow: '0 4px 6px rgba(99,102,241,0.25)',
                    '&:hover': {
                      background: 'linear-gradient(45deg, #4f46e5 30%, #9333ea 90%)',
                      boxShadow: '0 6px 12px rgba(99,102,241,0.3)',
                    },
                    transition: 'all 0.2s ease-in-out'
                  }}
                >
                  Sign In
                </Button>

                <Box sx={{ textAlign: 'center', mt: 2 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    Don't have an account?
                  </Typography>
                  <Button
                    fullWidth
                    variant="outlined"
                    size="large"
                    onClick={() => navigate('/signup')}
                    sx={{ 
                      borderRadius: 2,
                      py: 1.5,
                      fontWeight: 600,
                      borderColor: '#6366f1',
                      color: '#6366f1',
                      '&:hover': {
                        borderColor: '#4f46e5',
                        backgroundColor: 'rgba(99,102,241,0.05)',
                      },
                      transition: 'all 0.2s ease-in-out'
                    }}
                  >
                    Create Account
                  </Button>
                </Box>
              </Box>

              <Divider sx={{ my: 3 }}>
                <Typography variant="body2" color="text.secondary" sx={{ px: 2 }}>
                  Or try a demo
                </Typography>
              </Divider>
              
              <Box>
                <Typography 
                  variant="h6" 
                  align="center" 
                  sx={{ mb: 2, fontWeight: 600, color: 'text.primary' }}
                >
                  Quick Demo Access
                </Typography>
                
                {getQuickLoginButtons()}
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default LoginPage;