// components/TwoFactorSettings.jsx
import React, { useState, useEffect } from 'react';
import axios from '../api/axios';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import TwoFactorSetup from './TwoFactorSetup';

const TwoFactorSettings = () => {
  const [has2fa, setHas2fa] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [setupOpen, setSetupOpen] = useState(false);
  const [disableConfirmOpen, setDisableConfirmOpen] = useState(false);

  useEffect(() => {
    const check2faStatus = async () => {
      try {
        const response = await axios.get('auth/2fa/status/');
        setHas2fa(response.data.has_2fa);
      } catch (err) {
        setError('Failed to check 2FA status');
      } finally {
        setLoading(false);
      }
    };
    
    check2faStatus();
  }, []);

  const disable2fa = async () => {
    try {
      setLoading(true);
      await axios.delete('auth/2fa/disable/');
      setHas2fa(false);
      setDisableConfirmOpen(false);
    } catch (err) {
      setError('Failed to disable 2FA');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <CircularProgress />;
  }

  return (
    <Card sx={{ mt: 3 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Two-Factor Authentication
        </Typography>
        
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        
        <Typography variant="body1" sx={{ mb: 2 }}>
          {has2fa ? (
            'Two-factor authentication is currently enabled for your account.'
          ) : (
            'Two-factor authentication adds an extra layer of security to your account.'
          )}
        </Typography>
        
        {has2fa ? (
          <Button 
            variant="outlined" 
            color="error"
            onClick={() => setDisableConfirmOpen(true)}
            disabled={loading}
          >
            Disable 2FA
          </Button>
        ) : (
          <Button 
            variant="contained" 
            onClick={() => setSetupOpen(true)}
            disabled={loading}
          >
            Set Up 2FA
          </Button>
        )}
        
        <TwoFactorSetup 
          open={setupOpen} 
          onClose={() => {
            setSetupOpen(false);
            setHas2fa(true);
          }} 
        />
        
        <Dialog 
          open={disableConfirmOpen} 
          onClose={() => setDisableConfirmOpen(false)}
        >
          <DialogTitle>Disable Two-Factor Authentication?</DialogTitle>
          <DialogContent>
            <Typography>
              Are you sure you want to disable two-factor authentication? 
              This will reduce the security of your account.
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDisableConfirmOpen(false)}>Cancel</Button>
            <Button 
              onClick={disable2fa} 
              color="error"
              disabled={loading}
            >
              {loading ? <CircularProgress size={24} /> : 'Disable'}
            </Button>
          </DialogActions>
        </Dialog>
      </CardContent>
    </Card>
  );
};

export default TwoFactorSettings;