import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  InputAdornment,
  IconButton,
  LinearProgress,
  Typography,
  Box,
  styled
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  LockReset,
  CheckCircle,
  Error as ErrorIcon
} from '@mui/icons-material';
import CircularProgress from '@mui/material/CircularProgress';


// Styled components
const StrengthIndicator = styled(Box)(({ strength }) => ({
  height: 4,
  borderRadius: 2,
  marginTop: 4,
  backgroundColor: 
    strength === 'weak' ? '#ff4444' :
    strength === 'moderate' ? '#ffbb33' :
    strength === 'strong' ? '#00C851' : '#e0e0e0',
  transition: 'all 0.3s ease'
}));

const PasswordResetDialog = ({ open, onClose, forceReset = false }) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(null);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!open) {
      // Reset form when dialog closes
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordStrength(null);
      setErrors({});
      setSuccess(false);
    }
  }, [open]);

  const validatePassword = (password) => {
    const hasMinLength = password.length >= 8;
    const hasNumber = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    const hasLetter = /[a-zA-Z]/.test(password);

    let strength = 'weak';
    if (hasMinLength && hasNumber && hasSpecialChar && hasLetter) {
      strength = password.length > 12 ? 'strong' : 'moderate';
    }

    return {
      strength,
      hasMinLength,
      hasNumber,
      hasSpecialChar,
      hasLetter
    };
  };

  const handleNewPasswordChange = (e) => {
    const value = e.target.value;
    setNewPassword(value);
    
    if (value.length > 0) {
      const validation = validatePassword(value);
      setPasswordStrength(validation.strength);
    } else {
      setPasswordStrength(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});

    // Validate form
    const newErrors = {};
    
    if (!forceReset && !currentPassword) {
      newErrors.currentPassword = 'Current password is required';
    }
    
    if (!newPassword) {
      newErrors.newPassword = 'New password is required';
    } else {
      const validation = validatePassword(newPassword);
      if (validation.strength === 'weak') {
        newErrors.newPassword = 'Password must be stronger';
      }
    }
    
    if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setIsLoading(false);
      return;
    }

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      setSuccess(true);
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (err) {
      setErrors({ submit: err.message });
    } finally {
      setIsLoading(false);
    }
  };

  const getPasswordRequirements = () => {
    const validation = validatePassword(newPassword);
    
    return (
      <Box sx={{ mt: 1, mb: 2 }}>
        <Typography variant="caption" color="text.secondary">
          Password must contain:
        </Typography>
        <Box component="ul" sx={{ 
          pl: 2, 
          mt: 0.5,
          '& li': {
            display: 'flex',
            alignItems: 'center',
            fontSize: '0.75rem',
            mb: 0.5
          }
        }}>
          <li>
            {validation.hasMinLength ? (
              <CheckCircle color="success" sx={{ fontSize: 16, mr: 1 }} />
            ) : (
              <ErrorIcon color="error" sx={{ fontSize: 16, mr: 1 }} />
            )}
            At least 8 characters
          </li>
          <li>
            {validation.hasNumber ? (
              <CheckCircle color="success" sx={{ fontSize: 16, mr: 1 }} />
            ) : (
              <ErrorIcon color="error" sx={{ fontSize: 16, mr: 1 }} />
            )}
            At least one number
          </li>
          <li>
            {validation.hasSpecialChar ? (
              <CheckCircle color="success" sx={{ fontSize: 16, mr: 1 }} />
            ) : (
              <ErrorIcon color="error" sx={{ fontSize: 16, mr: 1 }} />
            )}
            At least one special character
          </li>
          <li>
            {validation.hasLetter ? (
              <CheckCircle color="success" sx={{ fontSize: 16, mr: 1 }} />
            ) : (
              <ErrorIcon color="error" sx={{ fontSize: 16, mr: 1 }} />
            )}
            At least one letter
          </li>
        </Box>
        {newPassword && (
          <>
            <StrengthIndicator strength={passwordStrength} />
            <Typography variant="caption" sx={{ 
              display: 'block',
              textAlign: 'right',
              color: 
                passwordStrength === 'weak' ? 'error.main' :
                passwordStrength === 'moderate' ? 'warning.main' :
                passwordStrength === 'strong' ? 'success.main' : 'text.secondary'
            }}>
              {passwordStrength ? `${passwordStrength} password` : ''}
            </Typography>
          </>
        )}
      </Box>
    );
  };

  return (
    <Dialog
      open={open}
      onClose={isLoading ? null : onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(12px)',
          boxShadow: '0 8px 32px rgba(9, 4, 70, 0.1)',
          border: '1px solid rgba(9, 4, 70, 0.1)'
        }
      }}
    >
      <DialogTitle sx={{ 
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        py: 3,
        borderBottom: '1px solid rgba(9, 4, 70, 0.08)'
      }}>
        <LockReset sx={{ color: '#090446', fontSize: 28 }} />
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          {forceReset ? 'Set New Password' : 'Change Password'}
        </Typography>
      </DialogTitle>
      
      <DialogContent sx={{ py: 3 }}>
        {success ? (
          <Box sx={{ 
            textAlign: 'center',
            py: 4
          }}>
            <CheckCircle sx={{ 
              fontSize: 60,
              color: 'success.main',
              mb: 2
            }} />
            <Typography variant="h6" sx={{ mb: 1 }}>
              Password changed successfully!
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Your password has been updated.
            </Typography>
          </Box>
        ) : (
          <form onSubmit={handleSubmit}>
            {!forceReset && (
              <TextField
                fullWidth
                label="Current Password"
                type={showCurrentPassword ? "text" : "password"}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                margin="normal"
                variant="outlined"
                error={!!errors.currentPassword}
                helperText={errors.currentPassword}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                        edge="end"
                      >
                        {showCurrentPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  )
                }}
              />
            )}
            
            <TextField
              fullWidth
              label="New Password"
              type={showNewPassword ? "text" : "password"}
              value={newPassword}
              onChange={handleNewPasswordChange}
              margin="normal"
              variant="outlined"
              error={!!errors.newPassword}
              helperText={errors.newPassword}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      edge="end"
                    >
                      {showNewPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                )
              }}
            />
            
            {getPasswordRequirements()}
            
            <TextField
              fullWidth
              label="Confirm New Password"
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              margin="normal"
              variant="outlined"
              error={!!errors.confirmPassword}
              helperText={errors.confirmPassword}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      edge="end"
                    >
                      {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                )
              }}
            />
            
            {errors.submit && (
              <Typography color="error" variant="body2" sx={{ mt: 1 }}>
                {errors.submit}
              </Typography>
            )}
            
            <DialogActions sx={{ 
              px: 0,
              pt: 3,
              justifyContent: 'space-between'
            }}>
              <Button
                onClick={onClose}
                disabled={isLoading}
                sx={{
                  borderRadius: '8px',
                  px: 3,
                  py: 1,
                  border: '1px solid rgba(9, 4, 70, 0.3)',
                  color: '#090446',
                  '&:hover': {
                    backgroundColor: 'rgba(9, 4, 70, 0.05)'
                  }
                }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isLoading}
                variant="contained"
                sx={{
                  borderRadius: '8px',
                  px: 3,
                  py: 1,
                  backgroundColor: '#090446',
                  '&:hover': {
                    backgroundColor: 'rgba(9, 4, 70, 0.9)'
                  }
                }}
              >
                {isLoading ? (
                  <>
                    <CircularProgress size={20} sx={{ color: 'white', mr: 1 }} />
                    Updating...
                  </>
                ) : 'Update Password'}
              </Button>
            </DialogActions>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default PasswordResetDialog;