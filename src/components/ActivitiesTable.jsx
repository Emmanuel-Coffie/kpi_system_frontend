import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Chip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  LinearProgress,
  Alert,
  Backdrop,
  IconButton
} from '@mui/material';
import {
  CalendarMonth,
  Edit,
  ArrowBack,
  Close
} from '@mui/icons-material';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const STATUS_OPTIONS = [
  { value: 'red', label: 'At Risk', color: '#f44336' },
  { value: 'yellow', label: 'On Track', color: '#ffc107' },
  { value: 'green', label: 'Completed', color: '#4caf50' },
  { value: 'grey', label: 'On Hold', color: '#9e9e9e' },
  { value: 'pink', label: 'Needs Attention', color: '#e91e63' },
];

const StatusOption = ({ option, selected, onClick }) => (
  <Box
    onClick={() => onClick(option.value)}
    sx={{
      display: 'flex',
      alignItems: 'center',
      p: 1.5,
      m: 0.5,
      borderRadius: '8px',
      border: `2px solid ${selected ? option.color : 'transparent'}`,
      backgroundColor: selected ? `${option.color}20` : 'transparent',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      '&:hover': {
        backgroundColor: `${option.color}10`,
      }
    }}
  >
    <Box
      sx={{
        width: 24,
        height: 24,
        backgroundColor: option.color,
        borderRadius: '4px',
        mr: 1.5,
        flexShrink: 0
      }}
    />
    <Typography variant="body1" sx={{ fontWeight: selected ? 'bold' : 'normal' }}>
      {option.label}
    </Typography>
  </Box>
);

const StatusDisplay = ({ status }) => {
  const option = STATUS_OPTIONS.find(opt => opt.value === status);
  
  if (!option) return (
    <Typography variant="body2" color="text.secondary">
      Not reported
    </Typography>
  );

  return (
    <Box sx={{ display: 'flex', alignItems: 'center' }}>
      <Box
        sx={{
          width: 16,
          height: 16,
          backgroundColor: option.color,
          borderRadius: '2px',
          mr: 1
        }}
      />
      <Typography variant="body2">
        {option.label}
      </Typography>
    </Box>
  );
};

const ActivitiesTable = ({ 
  activities, 
  currentPeriod, 
  selectedInitiative, 
  onBack, 
  onStatusChange,
  onSaveReport,
  loading,
  error,
  success
}) => {
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [currentEditActivity, setCurrentEditActivity] = useState(null);
  const [fieldsComplete, setFieldsComplete] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // Scroll to top when component mounts
    window.scrollTo(0, 0);
    
    if (currentEditActivity) {
      const requiredFields = ['status', 'challenges', 'way_forward'];
      const isComplete = requiredFields.every(
        field => currentEditActivity[field] && currentEditActivity[field].trim() !== ''
      );
      setFieldsComplete(isComplete);
    } else {
      setFieldsComplete(false);
    }
  }, [currentEditActivity]);

  const handleOpenEditDialog = (activity) => {
    setCurrentEditActivity({
      ...activity,
      status: activity.status || '',
      challenges: activity.challenges || '',
      way_forward: activity.way_forward || ''
    });
    setEditDialogOpen(true);
  };

  const handleCloseEditDialog = () => {
    setEditDialogOpen(false);
    setCurrentEditActivity(null);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSaveReport(currentEditActivity);
      setEditDialogOpen(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Backdrop
        open={true}
        sx={{
          zIndex: (theme) => theme.zIndex.drawer - 1,
          backdropFilter: 'blur(8px)',
          backgroundColor: 'rgba(9, 4, 70, 0.2)'
        }}
      />
      
      <Paper
        elevation={24}
        sx={{
          position: 'relative',
          zIndex: (theme) => theme.zIndex.drawer,
          width: '90%',
          maxWidth: '1400px',
          maxHeight: '90vh',
          m: 'auto',
          mt: 4,
          mb: 4,
          borderRadius: '16px',
          overflow: 'hidden',
          boxShadow: '0 20px 50px rgba(9, 4, 70, 0.3)',
          border: '1px solid rgba(9, 4, 70, 0.1)'
        }}
      >
        {/* Header Section */}
        <Box
          sx={{
            background: 'linear-gradient(135deg, #4024a7ff 0%, #f39393ff 100%)',
            color: 'white',
            p: 2,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            position: 'sticky',
            top: 0,
            zIndex: 1,
            height: '40px',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <IconButton 
              onClick={onBack}
              sx={{ 
                color: 'white',
                mr: 2,
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.1)'
                }
              }}
            >
              <ArrowBack />
            </IconButton>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                {selectedInitiative.title}
              </Typography>
            </Box>
          </Box>
          
          <Chip 
            label={`${MONTH_NAMES[currentPeriod.month - 1]} ${currentPeriod.year}`}
            icon={<CalendarMonth />}
            sx={{ 
              fontWeight: 'bold',
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              color: 'white'
            }}
          />
        </Box>

        {/* Main Content */}
        <Box sx={{ p: 3, overflow: 'auto', maxHeight: 'calc(90vh - 150px)' }}>
          {activities.length > 0 ? (
            <TableContainer component={Paper} elevation={0} sx={{ borderRadius: '12px' }}>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: '#f5f5f5', position: 'sticky', top: 0, zIndex: 1 }}>
                    <TableCell sx={{ fontWeight: 'bold', fontSize: '1rem', width: '25%' }}>Activity</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', fontSize: '1rem', width: '15%' }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', fontSize: '1rem', width: '25%' }}>Challenges</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', fontSize: '1rem', width: '25%' }}>Way Forward</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', fontSize: '1rem', width: '10%' }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {activities.map(activity => (
                    <TableRow key={activity.id} hover>
                      <TableCell sx={{ fontWeight: '500' }}>{activity.name}</TableCell>
                      <TableCell>
                        <StatusDisplay status={activity.status} />
                      </TableCell>
                      <TableCell>
                        {activity.challenges ? (
                          <Typography variant="body2">
                            {activity.challenges.length > 100 
                              ? `${activity.challenges.substring(0, 100)}...` 
                              : activity.challenges}
                          </Typography>
                        ) : (
                          <Typography variant="body2" color="text.secondary">
                            Not reported
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        {activity.way_forward ? (
                          <Typography variant="body2">
                            {activity.way_forward.length > 100 
                              ? `${activity.way_forward.substring(0, 100)}...` 
                              : activity.way_forward}
                          </Typography>
                        ) : (
                          <Typography variant="body2" color="text.secondary">
                            Not reported
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<Edit />}
                          onClick={() => handleOpenEditDialog(activity)}
                          sx={{
                            textTransform: 'none',
                            borderColor: '#090446',
                            color: '#090446',
                            '&:hover': {
                              backgroundColor: 'rgba(9, 4, 70, 0.05)',
                              borderColor: '#090446'
                            }
                          }}
                        >
                          Edit
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Alert severity="info" sx={{ borderRadius: '12px' }}>
              No activities found for this initiative
            </Alert>
          )}
        </Box>

        {/* Loading Indicator */}
        {loading && <LinearProgress sx={{ width: '100%' }} />}
      </Paper>

      {/* Edit Dialog */}
      <Dialog 
        open={editDialogOpen} 
        onClose={handleCloseEditDialog}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '16px',
            overflow: 'hidden'
          }
        }}
      >
        <DialogTitle sx={{ 
          backgroundColor: '#090446',
          color: 'white',
          fontWeight: 'bold',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          Edit Activity Report
          <IconButton 
            onClick={handleCloseEditDialog}
            sx={{ color: 'white' }}
          >
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
            {currentEditActivity?.name}
          </Typography>
          
          <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: '500' }}>
            Select Status
          </Typography>
          
          <Box sx={{ mb: 3 }}>
            {STATUS_OPTIONS.map(option => (
              <StatusOption
                key={option.value}
                option={option}
                selected={currentEditActivity?.status === option.value}
                onClick={(value) => setCurrentEditActivity({
                  ...currentEditActivity,
                  status: value
                })}
              />
            ))}
          </Box>

          <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: '500' }}>
            Challenges
          </Typography>
          <TextField
            value={currentEditActivity?.challenges || ''}
            onChange={(e) => setCurrentEditActivity({
              ...currentEditActivity,
              challenges: e.target.value
            })}
            multiline
            rows={4}
            fullWidth
            placeholder="Describe any challenges faced..."
            sx={{ mb: 3 }}
          />

          <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: '500' }}>
            Way Forward
          </Typography>
          <TextField
            value={currentEditActivity?.way_forward || ''}
            onChange={(e) => setCurrentEditActivity({
              ...currentEditActivity,
              way_forward: e.target.value
            })}
            multiline
            rows={4}
            fullWidth
            placeholder="Describe the planned way forward..."
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button 
            onClick={handleCloseEditDialog}
            sx={{
              color: '#090446',
              fontWeight: 'bold',
              '&:hover': {
                backgroundColor: 'rgba(9, 4, 70, 0.05)'
              }
            }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleSave}
            variant="contained"
            disabled={saving || !fieldsComplete}
            sx={{
              backgroundColor: '#090446',
              fontWeight: 'bold',
              '&:hover': {
                backgroundColor: '#1a237e'
              },
              '&:disabled': {
                backgroundColor: 'rgba(9, 4, 70, 0.5)'
              }
            }}
          >
            {saving ? 'Saving...' : 'Save Report'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Success/Error Messages */}
      {error && (
        <Alert 
          severity="error"
          sx={{
            position: 'fixed',
            bottom: 20,
            right: 20,
            width: 'auto',
            minWidth: '300px',
            borderRadius: '12px',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)'
          }}
          onClose={() => {}}
        >
          {error}
        </Alert>
      )}
      
      {success && (
        <Alert 
          severity="success"
          sx={{
            position: 'fixed',
            bottom: 20,
            right: 20,
            width: 'auto',
            minWidth: '300px',
            borderRadius: '12px',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)'
          }}
          onClose={() => {}}
        >
          {success}
        </Alert>
      )}
    </>
  );
};

export default ActivitiesTable;