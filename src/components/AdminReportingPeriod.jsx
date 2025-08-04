import React, { useState, useEffect } from 'react';
import {
  Box, Card, CardContent, Typography,
  TextField, Button, Select, MenuItem,
  FormControl, InputLabel, Checkbox,
  FormControlLabel, Table, TableBody,
  TableCell, TableHead, TableRow,
  Chip, IconButton, Paper, Snackbar,
  Alert, styled
} from '@mui/material';
import { TableContainer } from '@mui/material';

import {
  Save as SaveIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  CheckCircle as CheckIcon,
  Close as CloseIcon
} from '@mui/icons-material';
import { kpiAPI } from '../api/api';

const StyledCard = styled(Card)(({ theme }) => ({
  borderRadius: '16px',
  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
  marginBottom: theme.spacing(4),
  background: 'white',
  border: '1px solid rgba(0, 0, 0, 0.03)',
  '&:hover': {
    boxShadow: '0 6px 24px rgba(0, 0, 0, 0.1)',
  },
}));

const StyledTableHead = styled(TableHead)(({ theme }) => ({
  '& .MuiTableCell-root': {
    fontWeight: 600,
    color: 'white',
    background: '#090446',
  },
}));

const AdminReportingPeriod = () => {
  const [reportingPeriods, setReportingPeriods] = useState([]);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState('');
  const [openDate, setOpenDate] = useState('');
  const [closeDate, setCloseDate] = useState('');
  const [allowUserTargets, setAllowUserTargets] = useState(false);
  const [editingPeriod, setEditingPeriod] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchReportingPeriods();
  }, []);

  const fetchReportingPeriods = async () => {
    try {
      const response = await kpiAPI.getReportingPeriods();
      setReportingPeriods(response.data);
    } catch (error) {
      setErrorMessage('Failed to load reporting periods');
    }
  };

  const handleCreateOrUpdatePeriod = async () => {
    try {
      setLoading(true);
      const data = {
        year: selectedYear,
        month: selectedMonth,
        is_open: true,
        open_date: openDate,
        close_date: closeDate,
        allow_user_targets: allowUserTargets,
        is_active: editingPeriod?.is_active || false
      };

      if (editingPeriod) {
        await kpiAPI.updateReportingPeriod(editingPeriod.id, data);
        setSuccessMessage('Reporting period updated successfully!');
      } else {
        // Deactivate all other periods when creating a new active one
        if (data.is_active) {
          await kpiAPI.deactivateAllReportingPeriods();
        }
        await kpiAPI.createReportingPeriod(data);
        setSuccessMessage('Reporting period created successfully!');
      }

      setEditingPeriod(null);
      fetchReportingPeriods();
      resetForm();
    } catch (error) {
      setErrorMessage(error.response?.data?.message || 'Failed to save reporting period');
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePeriod = async (periodId) => {
    try {
      setLoading(true);
      await kpiAPI.deleteReportingPeriod(periodId);
      setSuccessMessage('Reporting period deleted successfully!');
      fetchReportingPeriods();
    } catch (error) {
      setErrorMessage(error.response?.data?.message || 'Failed to delete reporting period');
    } finally {
      setLoading(false);
    }
  };
  const isPeriodClosed = (period) => {
  if (!period.close_date) return true; // If no close date, consider it closed
  const today = new Date();
  const closeDate = new Date(period.close_date);
  return today > closeDate;
};

const toggleActiveStatus = async (periodId, isActive) => {
  try {
    setLoading(true);
    
    // If activating a period, first deactivate any currently active period
    if (isActive) {
      const currentlyActive = reportingPeriods.find(p => p.is_active);
      if (currentlyActive) {
        await kpiAPI.updateReportingPeriod(currentlyActive.id, { is_active: false });
      }
    }
    
    // Then update the selected period
    await kpiAPI.updateReportingPeriod(periodId, { is_active: isActive });
    
    setSuccessMessage(`Reporting period ${isActive ? 'activated' : 'deactivated'} successfully!`);
    fetchReportingPeriods();
  } catch (error) {
    setErrorMessage(error.response?.data?.message || 'Failed to update reporting period status');
  } finally {
    setLoading(false);
  }
};


  const handleEditPeriod = (period) => {
    setEditingPeriod(period);
    setSelectedYear(period.year);
    setSelectedMonth(period.month);
    setOpenDate(period.open_date);
    setCloseDate(period.close_date);
    setAllowUserTargets(period.allow_user_targets);
  };

  const resetForm = () => {
    setSelectedYear(new Date().getFullYear());
    setSelectedMonth('');
    setOpenDate('');
    setCloseDate('');
    setAllowUserTargets(false);
  };

  const handleCloseSnackbar = () => {
    setSuccessMessage('');
    setErrorMessage('');
  };

  return (
    <Box>
      <Snackbar
        open={!!successMessage}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert 
          severity="success" 
          icon={<CheckIcon />}
          sx={{ 
            background: '#4caf50',
            color: 'white',
            '& .MuiAlert-icon': { color: 'white' }
          }}
        >
          {successMessage}
        </Alert>
      </Snackbar>
      
      <Snackbar
        open={!!errorMessage}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert 
          severity="error" 
          icon={<CloseIcon />}
          sx={{ 
            background: '#f44336',
            color: 'white',
            '& .MuiAlert-icon': { color: 'white' }
          }}
        >
          {errorMessage}
        </Alert>
      </Snackbar>

      <StyledCard>
        <CardContent>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, color: '#090446' }}>
            {editingPeriod ? 'Edit Reporting Period' : 'Create New Reporting Period'}
          </Typography>
          
          <Box display="flex" gap={2} mb={2}>
            <TextField
              label="Year"
              type="number"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              inputProps={{ min: 2020, max: 2030 }}
              variant="outlined"
              fullWidth
              size="small"
            />
            
            <FormControl fullWidth size="small">
              <InputLabel>Month</InputLabel>
              <Select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                label="Month"
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map(month => (
                  <MenuItem key={month} value={month}>
                    {new Date(2000, month - 1, 1).toLocaleString('default', { month: 'long' })}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
          
          <Box display="flex" gap={2} mb={2}>
            <TextField
              label="Open Date"
              type="date"
              value={openDate}
              onChange={(e) => setOpenDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
              variant="outlined"
              fullWidth
              size="small"
            />
            
            <TextField
              label="Close Date"
              type="date"
              value={closeDate}
              onChange={(e) => setCloseDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
              variant="outlined"
              fullWidth
              size="small"
            />
          </Box>
{/* 
          <Box display="flex" gap={2} mb={2}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={allowUserTargets}
                  onChange={(e) => setAllowUserTargets(e.target.checked)}
                  color="primary"
                />
              }
              label="Allow User Targets"
            />
            {!editingPeriod && (
              <FormControlLabel
                control={
                  <Checkbox
                    checked={false}
                    onChange={(e) => {}}
                    color="primary"
                    disabled
                  />
                }
                label="Active Period"
                sx={{ color: 'text.secondary' }}
              />
            )}
          </Box> */}
          
          <Box display="flex" justifyContent="flex-end" mt={2}>
            {editingPeriod && (
              <Button
                variant="outlined"
                onClick={() => {
                  setEditingPeriod(null);
                  resetForm();
                }}
                sx={{ mr: 2 }}
              >
                Cancel
              </Button>
            )}
            <Button
              variant="contained"
              color="primary"
              startIcon={<SaveIcon />}
              onClick={handleCreateOrUpdatePeriod}
              disabled={!selectedMonth || !openDate || !closeDate || loading}
              sx={{
                background: '#090446',
                '&:hover': {
                  background: '#1a237e',
                }
              }}
            >
              {loading ? 'Saving...' : editingPeriod ? 'Update' : 'Create'}
            </Button>
          </Box>
        </CardContent>
      </StyledCard>

      <StyledCard>
        <CardContent>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, color: '#090446' }}>
              Reporting Periods
          </Typography>
          
          <TableContainer component={Paper} sx={{ borderRadius: '12px', overflow: 'hidden' }}>
            <Table>
              <StyledTableHead>
                <TableRow>
                  <TableCell>Year</TableCell>
                  <TableCell>Month</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Active</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </StyledTableHead>
              <TableBody>
                {reportingPeriods.map((period) => (
                  <TableRow 
                    key={`${period.year}-${period.month}`} 
                    hover
                    sx={{ '&:hover': { background: 'rgba(9, 4, 70, 0.03)' } }}
                  >
                    <TableCell>{period.year}</TableCell>
                    <TableCell>
                      {new Date(2000, period.month - 1, 1).toLocaleString('default', { month: 'long' })}
                    </TableCell>
                    <TableCell>
                      {isPeriodClosed(period) ? (
                        <Chip label="Closed" color="error" size="small" variant="outlined" />
                      ) : (
                        <Chip label="Open" color="success" size="small" variant="outlined" />
                      )}
                    </TableCell>
                    <TableCell>
                      <Checkbox
                        checked={period.is_active}
                        onChange={(e) => toggleActiveStatus(period.id, e.target.checked)}
                        color="primary"
                        disabled={loading}
                      />
                    </TableCell>
                    <TableCell>
                      <Box display="flex" gap={1}>
                        <IconButton
                          color="primary"
                          onClick={() => handleEditPeriod(period)}
                          disabled={loading}
                          sx={{
                            color: '#090446',
                            '&:hover': {
                              background: 'rgba(9, 4, 70, 0.1)',
                            },
                            '&:disabled': {
                              opacity: 0.5,
                            }
                          }}
                        >
                          <EditIcon />
                        </IconButton>
                        <IconButton
                          color="error"
                          onClick={() => handleDeletePeriod(period.id)}
                          disabled={loading || period.is_active}
                          sx={{
                            '&:hover': {
                              background: 'rgba(244, 67, 54, 0.1)',
                            },
                            '&:disabled': {
                              opacity: 0.5,
                            }
                          }}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </StyledCard>
    </Box>
  );
};

export default AdminReportingPeriod;