// components/TwoFactorSetup.jsx
import React, { useState, useContext } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from '../api/axios';
import {
  Box,
  Typography,
  TextField,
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

const TwoFactorSetup = ({ open, onClose }) => {
  const [token, setToken] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [setupData, setSetupData] = useState(null);
  const { fetchUserData } = useAuth();

  const startSetup = async () => {
    try {
      setLoading(true);
      const response = await axios.get('auth/2fa/setup/');
      setSetupData(response.data);
    } catch (err) {
      setError('Failed to start 2FA setup');
    } finally {
      setLoading(false);
    }
  };

  const verifyToken = async () => {
    try {
      setLoading(true);
      await axios.post('auth/2fa/verify/', { token });
      await fetchUserData();
      onClose();
    } catch (err) {
      setError('Invalid token. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Set Up Two-Factor Authentication</DialogTitle>
      <DialogContent>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        
        {!setupData ? (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Button 
              variant="contained" 
              onClick={startSetup}
              disabled={loading}
            >
              {loading ? <CircularProgress size={24} /> : 'Start Setup'}
            </Button>
          </Box>
        ) : (
          <>
            <Typography variant="body1" gutterBottom>
              Scan this QR code with your authenticator app:
            </Typography>
            
            <Box sx={{ display: 'flex', justifyContent: 'center', my: 2 }}>
              <img 
                src={setupData.qr_code} 
                alt="2FA QR Code" 
                style={{ width: 200, height: 200 }} 
              />
            </Box>
            
            <Typography variant="body2" gutterBottom>
              Or enter this key manually: <code>{setupData.provisioning_uri.split('secret=')[1].split('&')[0]}</code>
            </Typography>
            
            <TextField
              fullWidth
              label="Verification Code"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              margin="normal"
            />
            
            <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
              <Button 
                variant="contained" 
                onClick={verifyToken}
                disabled={loading || !token}
              >
                {loading ? <CircularProgress size={24} /> : 'Verify & Enable'}
              </Button>
            </Box>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default TwoFactorSetup;