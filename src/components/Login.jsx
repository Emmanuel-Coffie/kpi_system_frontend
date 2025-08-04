import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import TwoFactorVerify from './TwoFactorVerify';
import {
  Container,
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Alert,
  InputAdornment,
  IconButton,
  CircularProgress,
  createTheme,
  ThemeProvider,
} from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
const theme = createTheme({
  palette: {
    primary: {
      main: '#090446',
    },
    secondary: {
      main: '#3f37c9',
    },
    background: {
      default: '#f8f9fa',
    },
  },
  typography: {
    fontFamily: "'Inter', sans-serif",
    h5: {
      fontWeight: 700,
    },
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          backdropFilter: 'blur(10px)',
          backgroundColor: 'rgba(255, 255, 255, 0.85)',
          border: '1px solid rgba(255, 255, 255, 0.3)',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            '& fieldset': {
              borderColor: 'rgba(0, 0, 0, 0.1)',
            },
            '&:hover fieldset': {
              borderColor: '#4361ee',
            },
          },
        },
      },
    },
  },
});

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [show2faVerify, setShow2faVerify] = useState(false);
  const [usernameFor2fa, setUsernameFor2fa] = useState('');
  const [tempAccess, setTempAccess] = useState('');
  const [tempRefresh, setTempRefresh] = useState('');

  useEffect(() => {
    // Check for session expired query param
    if (location.search.includes('session_expired=1')) {
      setError('Your session has expired. Please login again.');
    }

    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate, location]);

  const handleSubmit = async (e) => {
  e.preventDefault();
  setError('');
  setIsLoading(true);
  
  try {
    const result = await login({ username, password });
    
    if (result.requires2fa) {
      setUsernameFor2fa(username);
      setTempAccess(result.tempAccess);
      setTempRefresh(result.tempRefresh);
      setShow2faVerify(true);
    } else {
      if (result?.is_superuser) {
        navigate('/admin/dashboard');
      } else {
        navigate('/dashboard');
      }
    }
  } catch (err) {
    setError('Invalid credentials');
  } finally {
    setIsLoading(false);
  }
};

  if (show2faVerify) {
    return (
      <TwoFactorVerify 
  username={usernameFor2fa}
  tempAccess={tempAccess}
  tempRefresh={tempRefresh}
  onBack={() => {
    setShow2faVerify(false);
    setUsernameFor2fa('');
  }}
/>
    );
  }

  const handleClickShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const handleMouseDownPassword = (e) => {
    e.preventDefault();
  };

  return (
    <ThemeProvider theme={theme}>
      {/* Background container with optional image */}
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundImage: 'url(/background.jpg)', // Replace with your image path
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      >
        <Container maxWidth="sm">
          <Card
            sx={{
              p: 4,
              width: '100%',
              maxWidth: 450,
              borderRadius: 4,
              boxShadow: '0 8px 32px rgba(31, 38, 135, 0.15)',
            }}
          >
            <CardContent>
              <Box sx={{ 
                display: 'flex', 
                justifyContent: 'center', 
                mb: 3,
                '& img': {
                  transition: 'transform 0.3s ease',
                  '&:hover': {
                    transform: 'scale(1.05)',
                  }
                }
              }}>
                <img
                  src="/LOGOECG.png"
                  alt="Logo"
                  style={{ width: 100, height: 100 }}
                />
              </Box>

              <Typography
                variant="h5"
                align="center"
                gutterBottom
                sx={{ 
                  fontWeight: 700, 
                  color: 'primary.main',
                  mb: 3,
                  letterSpacing: '0.5px'
                }}
              >
                KPI Reporting System
              </Typography>

              {error && (
                <Alert 
                  severity="error" 
                  sx={{ 
                    mb: 2,
                    borderRadius: 2,
                    boxShadow: 'none'
                  }}
                >
                  {error}
                </Alert>
              )}

              <Box 
                component="form" 
                onSubmit={handleSubmit} 
                noValidate
                sx={{ mt: 2 }}
              >
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  label="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoFocus
                  sx={{ mb: 2 }}
                  InputProps={{
                    style: {
                      borderRadius: 12,
                    }
                  }}
                />
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  sx={{ mb: 2 }}
                  InputProps={{
                    style: {
                      borderRadius: 12,
                    },
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label="toggle password visibility"
                          onClick={handleClickShowPassword}
                          onMouseDown={handleMouseDownPassword}
                          edge="end"
                          sx={{ color: 'text.secondary' }}
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  size="large"
                  disabled={isLoading}
                  sx={{
                    mt: 3,
                    mb: 2,
                    borderRadius: 12,
                    textTransform: 'none',
                    fontWeight: 600,
                    height: '48px',
                    fontSize: '1rem',
                    letterSpacing: '0.5px',
                    boxShadow: '0 4px 14px rgba(67, 97, 238, 0.3)',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: '0 6px 20px rgba(67, 97, 238, 0.4)',
                    }
                  }}
                >
                  {isLoading ? (
                    <CircularProgress size={24} color="inherit" />
                  ) : (
                    'Sign In'
                  )}
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Container>
      </Box>
    </ThemeProvider>
  );
};

export default Login;