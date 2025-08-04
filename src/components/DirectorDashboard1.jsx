// src/components/DirectorateDashboard.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import RefreshIcon from '@mui/icons-material/Refresh';
import { kpiAPI } from '../api/api';
import PasswordResetDialog from './PasswordResetDialog';
import ErrorIcon from '@mui/icons-material/Error';
import CancelIcon from '@mui/icons-material/Cancel';
import { Link } from 'react-router-dom';
import {Divider,
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TextField,
  Button,
  CircularProgress,
  Alert,
  Snackbar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  LinearProgress,
  AppBar,
  Toolbar,
  IconButton,
  Avatar,
  Card,
  CardContent,
  Grid,
  styled,
  alpha,
  Chip,
  Stack
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import SaveIcon from '@mui/icons-material/Save';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonIcon from '@mui/icons-material/Person';
import InsertChartIcon from '@mui/icons-material/InsertChart';
import ChecklistIcon from '@mui/icons-material/Checklist';
import PendingActionsIcon from '@mui/icons-material/PendingActions';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import EventIcon from '@mui/icons-material/Event';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import ScheduleIcon from '@mui/icons-material/Schedule';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PendingIcon from '@mui/icons-material/Pending';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import LockResetIcon from '@mui/icons-material/LockReset';


// Add this styled component for the scrollable table container
const ScrollableTableContainer = styled(Box)(({ theme }) => ({
  maxHeight: 'calc(100vh - 300px)', // Adjust this value based on your layout
  overflow: 'auto',
  '&::-webkit-scrollbar': {
    width: '8px',
    height: '8px',
  },
  '&::-webkit-scrollbar-thumb': {
    backgroundColor: alpha('#090446', 0.3),
    borderRadius: '4px',
  },
  '&::-webkit-scrollbar-thumb:hover': {
    backgroundColor: alpha('#090446', 0.5),
  },
}));

const ALLOWED_FILE_TYPES = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'jpg', 'jpeg', 'png'];
const MAX_FILE_SIZE_MB = 5;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

// Month names for display
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

// Styled components for glass effect
const GlassCard = styled(Card)(({ theme }) => ({
  background: alpha(theme.palette.background.paper, 0.8),
  backdropFilter: 'blur(10px)',
  boxShadow: '0 4px 30px rgba(0, 0, 0, 0.1)',
  border: '1px solid rgba(255, 255, 255, 0.3)',
  borderRadius: '16px',
  padding: theme.spacing(1),
  width : '170px',
  height: '95px',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  transition: 'transform 0.3s ease',
  '&:hover': {
    transform: 'translateY(-5px)'
  }
}));

const GlassTable = styled(TableContainer)(({ theme }) => ({
  background: alpha(theme.palette.background.paper, 0.8),
  backdropFilter: 'blur(10px)',
  boxShadow: '0 4px 30px rgba(0, 0, 0, 0.1)',
  border: '1px solid rgba(255, 255, 255, 0.3)',
  borderRadius: '16px',
  overflow: 'hidden'
}));

const GlassDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiPaper-root': {
    background: alpha(theme.palette.background.paper, 0.9),
    backdropFilter: 'blur(10px)',
    boxShadow: '0 4px 30px rgba(0, 0, 0, 0.1)',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    borderRadius: '16px',
    padding: theme.spacing(2)
  }
}));

const PrimaryButton = styled(Button)(({ theme }) => ({
  background: '#090446',
  color: 'white',
  fontWeight: 'bold',
  borderRadius: '8px',
  padding: '4px 12px',
  fontSize: '0.75rem',
  textTransform: 'none',
  minWidth: 'auto',
  '&:hover': {
    background: alpha('#090446', 0.9)
  }
}));

const SecondaryButton = styled(Button)(({ theme }) => ({
  background: alpha(theme.palette.background.paper, 0.8),
  color: '#090446',
  border: `1px solid #090446`,
  fontWeight: 'bold',
  borderRadius: '8px',
  padding: '4px 12px',
  fontSize: '0.75rem',
  textTransform: 'none',
  minWidth: 'auto',
  '&:hover': {
    background: alpha('#090446', 0.1)
  }
}));

const StatusChip = styled(Chip)(({ theme }) => ({
  fontWeight: 'bold',
  fontSize: '0.7rem',
  height: '24px',
  '& .MuiChip-label': {
    padding: '0 8px'
  }
}));

const DirectorateDashboard = () => {
    const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
const [forcePasswordReset, setForcePasswordReset] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [currentPeriod, setCurrentPeriod] = useState(null);
  const [kpis, setKpis] = useState([]);
  const [fileUploadOpen, setFileUploadOpen] = useState(false);
  const [selectedKpi, setSelectedKpi] = useState(null);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
const [currentEditField, setCurrentEditField] = useState(null);
const [currentEditKpi, setCurrentEditKpi] = useState(null);
const [characterCount, setCharacterCount] = useState(0);
const [autoSaveTimeout, setAutoSaveTimeout] = useState(null);
const [stats, setStats] = useState({
  totalKPIs: 0,
  submittedKPIs: 0,
  pendingKPIs: 0,
  daysLeft: 0,
  hoursLeft: 0,
  minutesLeft: 0,
  secondsLeft: 0,
  isCloseToDeadline: false
});
  
  const [anchorEl, setAnchorEl] = useState(null);
const open = Boolean(anchorEl);

const handleAvatarClick = (event) => {
  setAnchorEl(event.currentTarget);
};
const CountdownDisplay = ({ days, hours, minutes, seconds, isCloseToDeadline }) => {
  if (days > 1) {
    return (
      <Typography variant="h6" sx={{ fontWeight: 'bold', color: isCloseToDeadline ? 'warning.main' : '#090446' }}>
        {days} days left
      </Typography>
    );
  }
  
  if (days === 1) {
    return (
      <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'warning.main' }}>
        1 day left
      </Typography>
    );
  }
  
  if (hours > 0) {
    return (
      <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'error.main' }}>
        {hours}h {minutes}m left
      </Typography>
    );
  }
  
  if (minutes > 0) {
    return (
      <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'error.main' }}>
        {minutes}m {seconds}s left
      </Typography>
    );
  }
  
  return (
    <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'error.main' }}>
      {seconds}s left
    </Typography>
  );
};


useEffect(() => {
  if (!currentPeriod?.close_date) return;
  
  const updateInterval = () => {
    const timeLeft = calculateTimeLeft(currentPeriod.close_date);
    const isClose = timeLeft.days < 3;
    
    setStats(prev => ({
      ...prev,
      daysLeft: timeLeft.days,
      hoursLeft: timeLeft.hours,
      minutesLeft: timeLeft.minutes,
      secondsLeft: timeLeft.seconds,
      isCloseToDeadline: isClose
    }));
    
    // Update more frequently when close to deadline
    return isClose || timeLeft.days === 1 ? 1000 : 60000;
  };
  
  const intervalTime = updateInterval();
  const interval = setInterval(updateInterval, intervalTime);
  
  return () => clearInterval(interval);
}, [currentPeriod]);

const handleOpenEditDialog = (kpi, field) => {
  setCurrentEditKpi({ ...kpi });
  setCurrentEditField(field);
  setCharacterCount(kpi[field]?.length || 0);
  setEditDialogOpen(true);
};

const handleTextChange = (e) => {
  const value = e.target.value;
  setCurrentEditKpi(prev => ({
    ...prev,
    [currentEditField]: value
  }));
  setCharacterCount(value.length);
  
  // Clear any existing timeout
  if (autoSaveTimeout) clearTimeout(autoSaveTimeout);
  
  // Set new timeout for auto-save after 5 seconds of inactivity
  setAutoSaveTimeout(setTimeout(() => {
    if (currentEditKpi && currentEditField) {
      handleInputChange(currentEditKpi.id, currentEditField, currentEditKpi[currentEditField]);
    }
  }, 5000));
};

const handleSave = () => {
  if (currentEditKpi && currentEditField) {
    handleInputChange(currentEditKpi.id, currentEditField, currentEditKpi[currentEditField]);
  }
  setEditDialogOpen(false);
  if (autoSaveTimeout) clearTimeout(autoSaveTimeout);
};

const handleMenuClose = () => {
  setAnchorEl(null);
};

const fetchData = useCallback(async () => {
  if (!user || !user.directorates?.length) {
    navigate('/login');
    return;
  }

  try {
    setLoading(true);
    
    const directorate = user.directorates[0];
    const periodResponse = await kpiAPI.getCurrentReportingPeriod();
    if (!periodResponse.data) {
      setCurrentPeriod(null);
      setLoading(false);
      return;
    }
    setCurrentPeriod(periodResponse.data);

    // Use the period's year and month to fetch KPIs
    const kpisResponse = await kpiAPI.getKPIData(
      directorate.id,
      periodResponse.data.year,
      periodResponse.data.month
    );
    
    setKpis(kpisResponse.data.kpis);
    
    const total = kpisResponse.data.kpis.length;
    const nonApplicable = kpisResponse.data.non_applicable_count || 0;
    const applicableCount = total - nonApplicable;
    const submitted = kpisResponse.data.kpis.filter(k => k.is_submitted && k.is_applicable).length;
    const timeLeft = calculateTimeLeft(periodResponse.data.close_date);

    setStats({
      totalKPIs: total,
      submittedKPIs: submitted,
      pendingKPIs: applicableCount - submitted,
      nonApplicableKPIs: nonApplicable,
      daysLeft: timeLeft.days,
      hoursLeft: timeLeft.hours,
      minutesLeft: timeLeft.minutes,
      isCloseToDeadline: timeLeft.days < 3
    });
  } catch (err) {
    setError(err.response?.data?.error || 'Failed to fetch data');
  } finally {
    setLoading(false);
  }
}, [user, navigate]);

  useEffect(() => {
    fetchData();
  }, [fetchData, user]);

const calculateTimeLeft = (endDate) => {
  if (!endDate) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  
  // Set end date to midnight of the close date
  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999); // Set to end of day
  
  const now = new Date();
  const diffTime = end - now;
  
  if (diffTime <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  
  const days = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diffTime % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diffTime % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diffTime % (1000 * 60)) / 1000);
  
  return { days, hours, minutes, seconds };
};

 


  // Check if all fields in a KPI row are filled
  const isKpiComplete = (kpi) => {
    return (
      kpi.actual_value !== null && 
      kpi.actual_value !== '' && 
      kpi.reason_for_performance && 
      kpi.reason_for_performance.trim() !== '' && 
      kpi.way_forward && 
      kpi.way_forward.trim() !== ''
    );
  };

  // Optimized input change handler
  const handleInputChange = useCallback((kpiId, field, value) => {
    setKpis(prevKpis =>
      prevKpis.map(kpi =>
        kpi.id === kpiId ? { ...kpi, [field]: value } : kpi
      )
    );
  }, []);

const handleSaveKpi = useCallback(async (kpiId) => {
  try {
    setSaving(true);
    const kpiToSave = kpis.find(k => k.id === kpiId);

    const directorateId = user.directorates[0].id;
    
    const saveData = {
      kpis: [{
        predefined_kpi_id: kpiId,
        directorate_id: directorateId,
        actual_value: kpiToSave.actual_value || null,
        reason_for_performance: kpiToSave.reason_for_performance || '',
        way_forward: kpiToSave.way_forward || '',
        is_submitted: true,
        year: currentPeriod.year,
        month: currentPeriod.month
      }]
    };

    const response = await kpiAPI.saveKPIData(saveData);
    
    if (response.data?.saved_kpis?.length > 0) {
      const savedKpi = response.data.saved_kpis[0];
      
      setKpis(prevKpis =>
        prevKpis.map(kpi =>
          kpi.id === kpiId 
            ? { 
                ...kpi, 
                kpi_actual_id: savedKpi.kpi_actual_id,
                is_submitted: true,
              } 
            : kpi
        )
      );
      
      
      setStats(prevStats => ({
  ...prevStats,
  submittedKPIs: prevStats.submittedKPIs + 1,
  pendingKPIs: prevStats.pendingKPIs - 1
}));

setSuccess('KPI submitted successfully!');
      
      return {
        ...kpiToSave,
        kpi_actual_id: savedKpi.kpi_actual_id,
        is_submitted: true
      };
    } else {
      setError('Failed to save KPI data: no response data');
      return null;
    }
  } catch (err) {
    console.error('Error saving KPI:', err);
    setError(err.response?.data?.error || 'Failed to save KPI data');
    return null;
  } finally {
    setSaving(false);
  }
}, [kpis, user, currentPeriod]);

const handleFileUploadOpen = (kpi) => {
  // Make sure we're using the latest version of the KPI from state
  const currentKpi = kpis.find(k => k.id === kpi.id) || kpi;
  setSelectedKpi(currentKpi);
  setFileUploadOpen(true);
};

const calculateDaysLeft = (endDate) => {
  if (!endDate) return 0;
  const today = new Date();
  const end = new Date(endDate);
  
  // Set both dates to midnight for accurate day difference
  today.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  
  const diffTime = end - today;
  const daysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  // Return 0 if the window has already closed (negative days)
  return daysLeft >= 0 ? daysLeft : 0;
};

  const handleFileUploadClose = () => {
    setFileUploadOpen(false);
    setFile(null);
    setSelectedKpi(null);
  };

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

const handleUpload = async () => {
  if (!file || !selectedKpi) {
    setError('Please select a file to upload');
    return;
  }

  // Check file type
  const fileExtension = file.name.split('.').pop().toLowerCase();
  if (!ALLOWED_FILE_TYPES.includes(fileExtension)) {
    setError(`File type not allowed. Please upload one of: ${ALLOWED_FILE_TYPES.join(', ')}`);
    return;
  }

  // Check file size
  if (file.size > MAX_FILE_SIZE_BYTES) {
    setError(`File size exceeds the maximum limit of ${MAX_FILE_SIZE_MB}MB`);
    return;
  }

  try {
    setUploading(true);
    setError('');
    setSuccess('');

    let kpiToUpload = selectedKpi;
    if (!selectedKpi.kpi_actual_id) {
      const savedKpi = await handleSaveKpi(selectedKpi.id);
      if (!savedKpi || !savedKpi.kpi_actual_id) {
        throw new Error('Failed to save KPI before upload. Please try again.');
      }
      kpiToUpload = savedKpi;
    }

    const formData = new FormData();
    formData.append('file', file);

    const response = await kpiAPI.uploadKPIDocuments(kpiToUpload.kpi_actual_id, formData);
    
    if (response.status !== 201) {
      throw new Error(response.data?.error || 'File upload failed');
    }

    await fetchData();
    
    setSuccess('Document uploaded successfully! It may take a moment to appear.');
    handleFileUploadClose();
  } catch (err) {
    let errorMessage = 'Failed to upload file';
    
    if (err.response) {
      if (err.response.status === 413) {
        errorMessage = 'File is too large. Maximum size is 5MB.';
      } else if (err.response.data?.error) {
        errorMessage = err.response.data.error;
      }
    } else if (err.message) {
      errorMessage = err.message;
    }
    
    setError(errorMessage);
  } finally {
    setUploading(false);
  }
};

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleCloseAlert = () => {
    setError('');
    setSuccess('');
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
        <CircularProgress size={60} thickness={4} sx={{ color: '#090446' }} />
      </Box>
    );
  }  

  // Replace the existing if (!currentPeriod) block with this:
if (!currentPeriod) {
  return (
    <Box 
      sx={{ 
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%)',
        p: 4,
        textAlign: 'center'
      }}
    >
      <Box sx={{ maxWidth: '600px', width: '100%' }}>
        <Alert 
          severity="error" 
          sx={{ 
            width: '100%',
            borderRadius: '16px',
            p: 4,
            mb: 3,
            fontSize: '1.1rem',
            '& .MuiAlert-message': {
              width: '100%'
            }
          }}
        >
          <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 2 }}>
            Reporting Window Closed
          </Typography>
          <Typography variant="body1" sx={{ mb: 3 }}>
            The reporting window is currently closed. Please check back during the next reporting period.
          </Typography>
          
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mt: 3 }}>
            <PrimaryButton
              onClick={fetchData}
              startIcon={<RefreshIcon />}
              sx={{ px: 4 }}
            >
              Retry
            </PrimaryButton>
            <SecondaryButton
              onClick={handleLogout}
              startIcon={<LogoutIcon />}
              sx={{ px: 4 }}
            >
              Logout
            </SecondaryButton>
          </Box>
        </Alert>
      </Box>
    </Box>
  );
}

  return (
    <Box sx={{ 
      background: 'linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%)',
      minHeight: '100vh',
      pb: 4
    }}>
      <AppBar 
  position="sticky" // Changed from static to sticky
  sx={{ 
    background: 'rgba(9, 4, 70, 0.8)',
    backdropFilter: 'blur(10px)',
    boxShadow: 'none',
    zIndex: (theme) => theme.zIndex.drawer + 1,
  }}
>
  <Toolbar>
    <Box sx={{ display: 'flex', alignItems: 'center', mr: 2 }}>
      <img 
        src="/LOGOECG.png" 
        alt="Logo" 
        style={{ height: 40, marginRight: 16 }} 
      />
    </Box>
    
    <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 'bold' }}>
      KPI Reporting System
    </Typography>
    
     <Button
    component={Link}
    to="/initiatives"
    variant="contained"
    sx={{
      mr: 2,
      background: 'white',
      color: '#090446',
      fontWeight: 'bold',
      borderRadius: '8px',
      textTransform: 'none',
      '&:hover': {
        background: alpha('#fff', 0.9)
      }
    }}
    startIcon={<PendingActionsIcon />}
  >
    Go to Initiatives
  </Button>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
      <IconButton
        onClick={handleAvatarClick}
        size="small"
        sx={{ ml: 2 }}
        aria-controls={open ? 'account-menu' : undefined}
        aria-haspopup="true"
        aria-expanded={open ? 'true' : undefined}
      >
        <Avatar sx={{ 
          bgcolor: alpha('#fff', 0.2),
          width: 40, 
          height: 40,
          '&:hover': {
            bgcolor: alpha('#fff', 0.3)
          }
        }}>
          <PersonIcon />
        </Avatar>
      </IconButton>
      <Menu
  anchorEl={anchorEl}
  id="account-menu"
  open={open}
  onClose={handleMenuClose}
  onClick={handleMenuClose}
  PaperProps={{
    elevation: 4,
    sx: {
      overflow: 'visible',
      filter: 'drop-shadow(0px 4px 20px rgba(0,0,0,0.15))',
      mt: 1.5,
      minWidth: 250,
      borderRadius: '12px',
      background: 'rgba(255, 255, 255, 0.95)',
      backdropFilter: 'blur(20px)',
      border: '1px solid rgba(9, 4, 70, 0.1)',
      '& .MuiAvatar-root': {
        width: 32,
        height: 32,
        ml: -0.5,
        mr: 1,
      },
      '&:before': {
        content: '""',
        display: 'block',
        position: 'absolute',
        top: 0,
        right: 14,
        width: 12,
        height: 12,
        bgcolor: 'rgba(255, 255, 255, 0.95)',
        transform: 'translateY(-50%) rotate(45deg)',
        zIndex: 0,
        borderTop: '1px solid rgba(9, 4, 70, 0.1)',
        borderLeft: '1px solid rgba(9, 4, 70, 0.1)',
      },
    },
  }}
  transformOrigin={{ horizontal: 'right', vertical: 'top' }}
  anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
>
  <MenuItem sx={{ 
    pointerEvents: 'none',
    '&:hover': { background: 'transparent' },
    py: 2,
    borderBottom: '1px solid rgba(9, 4, 70, 0.08)'
  }}>
    <Avatar sx={{ 
      bgcolor: '#090446',
      width: 40, 
      height: 40,
      mr: 2,
      fontSize: '1rem',
      fontWeight: 'bold'
    }}>
      {user?.username?.charAt(0).toUpperCase()}
    </Avatar>
    <Box>
      <Typography variant="subtitle2" sx={{ 
        fontWeight: 'bold',
        color: '#090446'
      }}>
        {user?.directorates?.[0]?.name || 'Directorate'}
      </Typography>
      <Typography variant="caption" sx={{ 
        color: 'text.secondary',
        fontSize: '0.75rem',
        display: 'block',
        lineHeight: 1.2
      }}>
        {user?.email}
      </Typography>
    </Box>
  </MenuItem>
  
  <MenuItem 
    onClick={() => {
      handleMenuClose();
      setPasswordDialogOpen(true);
    }}
    sx={{
      py: 1.5,
      '&:hover': {
        background: 'rgba(9, 4, 70, 0.05)'
      }
    }}
  >
    <ListItemIcon sx={{ minWidth: 36 }}>
      <LockResetIcon fontSize="small" sx={{ color: '#090446' }} />
    </ListItemIcon>
    <Typography variant="body2">Change Password</Typography>
  </MenuItem>
  
  <Divider sx={{ my: 0.5 }} />
  
  <MenuItem 
    onClick={handleLogout}
    sx={{
      py: 1.5,
      '&:hover': {
        background: 'rgba(9, 4, 70, 0.05)'
      }
    }}
  >
    <ListItemIcon sx={{ minWidth: 36 }}>
      <LogoutIcon fontSize="small" sx={{ color: '#090446' }} />
    </ListItemIcon>
    <Typography variant="body2">Logout</Typography>
  </MenuItem>
</Menu>
      <PasswordResetDialog 
  open={passwordDialogOpen} 
  onClose={() => setPasswordDialogOpen(false)}
/>

{forcePasswordReset && (
  <PasswordResetDialog 
    open={forcePasswordReset}
    onClose={() => {}}
    forceReset={true}
  />
)}
    </Box>
  </Toolbar>
</AppBar>

      <Box sx={{ px: 4, pt: 3 }}>

        {/* Stats Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {/* Reporting Period Card */}
          <Grid item xs={12} sm={6} md={2}>
            <GlassCard>
              <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 1 }}>
                <CalendarTodayIcon color="primary" sx={{ fontSize: 30, mb: 1 }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#090446', textAlign: 'center' }}>
                  {MONTH_NAMES[currentPeriod.month - 1]} {currentPeriod.year}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', textAlign: 'center' }}>
                  Reporting Period
                </Typography>
              </CardContent>
            </GlassCard>
          </Grid>
          
          {/* Reporting Window Card */}
<Grid item xs={12} sm={6} md={2}>
  <GlassCard sx={{
    border: stats.isCloseToDeadline ? '2px solid' : 'none',
    borderColor: stats.isCloseToDeadline ? 'warning.main' : 'transparent',
    animation: stats.daysLeft === 0 && stats.hoursLeft < 12 ? 
      'pulse 2s infinite' : 'none',
    '@keyframes pulse': {
      '0%': { boxShadow: '0 0 0 0 rgba(244, 67, 54, 0.4)' },
      '70%': { boxShadow: '0 0 0 10px rgba(244, 67, 54, 0)' },
      '100%': { boxShadow: '0 0 0 0 rgba(244, 67, 54, 0)' }
    }
  }}>
    <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 1 }}>
      {stats.isCloseToDeadline ? (
        <AccessTimeIcon color={stats.daysLeft === 0 ? "error" : "warning"} sx={{ fontSize: 30, mb: 1 }} />
      ) : (
        <ScheduleIcon color="primary" sx={{ fontSize: 30, mb: 1 }} />
      )}
      <CountdownDisplay 
        days={stats.daysLeft} 
        hours={stats.hoursLeft} 
        minutes={stats.minutesLeft}
        seconds={stats.secondsLeft}
        isCloseToDeadline={stats.isCloseToDeadline}
      />
      <Typography variant="caption" sx={{ 
        color: 'text.secondary', 
        textAlign: 'center',
        mt: 0.5
      }}>
        {new Date(currentPeriod.open_date).toLocaleDateString()} - {new Date(currentPeriod.close_date).toLocaleDateString()}
      </Typography>
    </CardContent>
  </GlassCard>
</Grid>
          
          {/* KPIs Stats Cards */}
          <Grid item xs={12} sm={6} md={2}>
            <GlassCard>
              <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 1 }}>
                <InsertChartIcon color="primary" sx={{ fontSize: 30, mb: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#090446' }}>
                  {stats.totalKPIs}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', textAlign: 'center' }}>
                  Total KPIs
                </Typography>
              </CardContent>
            </GlassCard>
          </Grid>
          
          <Grid item xs={12} sm={6} md={2}>
            <GlassCard>
              <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 1 }}>
                <ChecklistIcon color="success" sx={{ fontSize: 30, mb: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'success.main' }}>
                  {stats.submittedKPIs}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', textAlign: 'center' }}>
                  Submitted
                </Typography>
              </CardContent>
            </GlassCard>
          </Grid>
          
          <Grid item xs={12} sm={6} md={2}>
            <GlassCard>
              <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 1 }}>
                <PendingActionsIcon color="warning" sx={{ fontSize: 30, mb: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'warning.main' }}>
                  {stats.pendingKPIs}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', textAlign: 'center' }}>
                  Pending
                </Typography>
              </CardContent>
            </GlassCard>
          </Grid>
          <Grid item xs={12} sm={6} md={2}>
  <GlassCard>
    <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 1 }}>
      <CancelIcon color="disabled" sx={{ fontSize: 30, mb: 1 }} />
      <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'text.disabled' }}>
        {stats.nonApplicableKPIs}
      </Typography>
      <Typography variant="caption" sx={{ color: 'text.secondary', textAlign: 'center' }}>
        Not Applicable
      </Typography>
    </CardContent>
  </GlassCard>
</Grid>
        </Grid>
        
        {/* KPI Table */}
        <GlassTable component={Paper}>
          <Table>
            <TableHead>
              <TableRow sx={{ background: alpha('#090446', 0.1) }}>
                <TableCell sx={{ fontWeight: 'bold' }}>KPI</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Unit</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Target</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Actual</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Reason for Performance</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Way Forward</TableCell>
                <TableCell sx={{ fontWeight: 'bold', width: '10px' }}></TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
  {kpis.map((kpi) => (
    <TableRow 
      key={kpi.id} 
      sx={{ 
        '&:last-child td, &:last-child th': { border: 0 },
        '&:hover': { background: alpha('#090446', 0.03) },
        bgcolor: !kpi.is_applicable ? alpha('#f5f5f5', 0.5) : 'inherit',
        opacity: !kpi.is_applicable ? 0.7 : 1
      }}
    >
      <TableCell>
        {kpi.name}
        {!kpi.is_applicable && (
          <Chip 
            label="Not Applicable" 
            size="small" 
            sx={{ 
              ml: 1,
              fontSize: '0.6rem',
              height: '20px',
              bgcolor: 'grey.200',
              color: 'text.secondary'
            }} 
          />
        )}
      </TableCell>
      <TableCell>{kpi.unit_of_measurement}</TableCell>
      <TableCell>{kpi.target_value}</TableCell>
      <TableCell>
        {kpi.is_applicable ? (
          <TextField
            type="number"
            value={kpi.actual_value || ''}
            onChange={(e) => handleInputChange(kpi.id, 'actual_value', e.target.value)}
            size="small"
            fullWidth
            sx={{ background: alpha('#fff', 0.8) }}
          />
        ) : (
          <Typography variant="body2" sx={{ color: 'text.disabled', fontStyle: 'italic' }}>
            N/A
          </Typography>
        )}
      </TableCell>
      <TableCell 
        sx={{ 
          cursor: kpi.is_applicable ? 'pointer' : 'default',
          '&:hover': { 
            background: kpi.is_applicable ? alpha('#090446', 0.05) : 'inherit',
            '& .edit-hint': {
              opacity: kpi.is_applicable ? 1 : 0
            }
          },
          position: 'relative',
          minWidth: '200px'
        }}
        onClick={() => kpi.is_applicable && handleOpenEditDialog(kpi, 'reason_for_performance')}
      >
        {kpi.is_applicable ? (
          <>
            <Typography variant="body2" sx={{ 
              whiteSpace: 'pre-wrap',
              maxHeight: '80px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 3,
              WebkitBoxOrient: 'vertical',
              pr: 2
            }}>
              {kpi.reason_for_performance || (
                <Typography variant="caption" sx={{ color: 'text.secondary', fontStyle: 'italic' }}>
                  Click to add reason...
                </Typography>
              )}
            </Typography>
            <Box className="edit-hint" sx={{
              position: 'absolute',
              top: 4,
              right: 4,
              opacity: 0,
              transition: 'opacity 0.2s ease',
              bgcolor: 'background.paper',
              borderRadius: '4px',
              px: 0.5,
              fontSize: '0.6rem',
              color: 'text.secondary'
            }}>
              Edit
            </Box>
          </>
        ) : (
          <Typography variant="body2" sx={{ color: 'text.disabled', fontStyle: 'italic' }}>
            Not required
          </Typography>
        )}
      </TableCell>
      <TableCell 
        sx={{ 
          cursor: kpi.is_applicable ? 'pointer' : 'default',
          '&:hover': { 
            background: kpi.is_applicable ? alpha('#090446', 0.05) : 'inherit',
            '& .edit-hint': {
              opacity: kpi.is_applicable ? 1 : 0
            }
          },
          position: 'relative',
          minWidth: '200px'
        }}
        onClick={() => kpi.is_applicable && handleOpenEditDialog(kpi, 'way_forward')}
      >
        {kpi.is_applicable ? (
          <>
            <Typography variant="body2" sx={{ 
              whiteSpace: 'pre-wrap',
              maxHeight: '80px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 3,
              WebkitBoxOrient: 'vertical',
              pr: 2
            }}>
              {kpi.way_forward || (
                <Typography variant="caption" sx={{ color: 'text.secondary', fontStyle: 'italic' }}>
                  Click to add way forward...
                </Typography>
              )}
            </Typography>
            <Box className="edit-hint" sx={{
              position: 'absolute',
              top: 4,
              right: 4,
              opacity: 0,
              transition: 'opacity 0.2s ease',
              bgcolor: 'background.paper',
              borderRadius: '4px',
              px: 0.5,
              fontSize: '0.6rem',
              color: 'text.secondary'
            }}>
              Edit
            </Box>
          </>
        ) : (
          <Typography variant="body2" sx={{ color: 'text.disabled', fontStyle: 'italic' }}>
            Not required
          </Typography>
        )}
      </TableCell>
      <TableCell align="center">
        {!kpi.is_applicable ? (
          <CancelIcon color="disabled" fontSize="small" />
        ) : kpi.is_submitted ? (
          <CheckCircleIcon color="success" fontSize="small" />
        ) : (
          <PendingIcon color="warning" fontSize="small" />
        )}
      </TableCell>
      <TableCell>
        {kpi.is_applicable ? (
          <Stack direction="column" spacing={1}>
            <PrimaryButton
              size="small"
              startIcon={<SaveIcon fontSize="small" />}
              onClick={() => handleSaveKpi(kpi.id)}
              disabled={saving || !isKpiComplete(kpi)}
            >
              {saving ? <CircularProgress size={16} color="inherit" /> : 'Submit'}
            </PrimaryButton>
            <SecondaryButton
              size="small"
              startIcon={<CloudUploadIcon fontSize="small" />}
              onClick={() => handleFileUploadOpen(kpi)}
              disabled={!kpi.is_submitted}
            >
              Upload
            </SecondaryButton>
            {kpi.documents?.length > 0 && (
              <Typography variant="caption" sx={{ 
                color: 'success.main', 
                fontWeight: 'bold',
                fontSize: '0.7rem',
                textAlign: 'center'
              }}>
                {kpi.documents.length} file(s)
              </Typography>
            )}
          </Stack>
        ) : (
          <Typography variant="caption" sx={{ 
            color: 'text.disabled',
            fontStyle: 'italic',
            display: 'block',
            textAlign: 'center'
          }}>
            No actions required
          </Typography>
        )}
      </TableCell>
    </TableRow>
  ))}
</TableBody>
          </Table>
        </GlassTable>

        {/* File Upload Dialog */}
        <GlassDialog open={fileUploadOpen} onClose={handleFileUploadClose}>
          <DialogTitle sx={{ fontWeight: 'bold', color: '#090446' }}>
            Upload Proof for {selectedKpi?.name}
          </DialogTitle>
          <DialogContent>
            <Box sx={{ mt: 2, mb: 3 }}>
              <input
                type="file"
                onChange={handleFileChange}
                disabled={uploading}
                style={{ display: 'none' }}
                id="file-upload"
              />
              <label htmlFor="file-upload">
                <PrimaryButton
                  component="span"
                  startIcon={<CloudUploadIcon />}
                  disabled={uploading}
                >
                  Choose File
                </PrimaryButton>
              </label>
              {file && (
                <Typography variant="body2" sx={{ mt: 1 }}>
                  Selected: {file.name}
                </Typography>
              )}
            </Box>
            {uploading && <LinearProgress sx={{ mb: 2 }} />}
          </DialogContent>
          <DialogActions>
            <SecondaryButton onClick={handleFileUploadClose} disabled={uploading}>
              Cancel
            </SecondaryButton>
            <PrimaryButton 
              onClick={handleUpload} 
              disabled={!file || uploading}
              startIcon={uploading ? <CircularProgress size={20} color="inherit" /> : null}
            >
              {uploading ? 'Uploading...' : 'Upload'}
            </PrimaryButton>
          </DialogActions>
        </GlassDialog>
 <GlassDialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="md" fullWidth>
  <DialogTitle sx={{ fontWeight: 'bold', color: '#090446', display: 'flex', justifyContent: 'space-between' }}>
    <Box>
      Edit {currentEditField === 'reason_for_performance' ? 'Reason for Performance' : 'Way Forward'}
      <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary' }}>
        {currentEditKpi?.name}
      </Typography>
    </Box>
    <Chip 
      label={`${characterCount}/2000`} 
      size="small"
      color={characterCount > 2000 ? 'error' : 'default'}
      sx={{ 
        fontWeight: 'bold',
        alignSelf: 'center'
      }}
    />
  </DialogTitle>
  <DialogContent>
    <TextField
      value={currentEditKpi?.[currentEditField] || ''}
      onChange={handleTextChange}
      multiline
      rows={12}
      fullWidth
      sx={{ 
        mt: 2,
        '& .MuiOutlinedInput-root': {
          fontSize: '0.9rem',
          lineHeight: 1.5
        }
      }}
      inputProps={{
        maxLength: 2000,
        spellCheck: true
      }}
    />
    
    <Box sx={{ 
      display: 'flex', 
      gap: 1, 
      mt: 2,
      flexWrap: 'wrap'
    }}>
      <Button
        size="small"
        variant="outlined"
        onClick={() => {
          const currentText = currentEditKpi?.[currentEditField] || '';
          setCurrentEditKpi(prev => ({
            ...prev,
            [currentEditField]: currentText + '\n• '
          }));
        }}
        sx={{ fontSize: '0.7rem' }}
      >
        Add Bullet
      </Button>
      <Button
        size="small"
        variant="outlined"
        onClick={() => {
          const currentText = currentEditKpi?.[currentEditField] || '';
          setCurrentEditKpi(prev => ({
            ...prev,
            [currentEditField]: '**' + currentText + '**'
          }));
        }}
        sx={{ fontSize: '0.7rem' }}
      >
        Bold
      </Button>
      <Button
        size="small"
        variant="outlined"
        onClick={() => {
          const currentText = currentEditKpi?.[currentEditField] || '';
          setCurrentEditKpi(prev => ({
            ...prev,
            [currentEditField]: currentText + '\n\n'
          }));
        }}
        sx={{ fontSize: '0.7rem' }}
      >
        Add Paragraph
      </Button>
    </Box>
    
    <Typography variant="caption" sx={{ 
      display: 'block',
      mt: 1,
      color: characterCount > 2000 ? 'error.main' : 'text.secondary'
    }}>
      {characterCount > 2000 ? 'Character limit exceeded' : 'Maximum 2000 characters'}
    </Typography>
  </DialogContent>
  <DialogActions sx={{ p: 2 }}>
    <SecondaryButton 
      onClick={() => setEditDialogOpen(false)}
      sx={{ borderRadius: '8px' }}
    >
      Cancel
    </SecondaryButton>
    <PrimaryButton 
      onClick={handleSave}
      disabled={characterCount > 2000}
      sx={{ borderRadius: '8px' }}
    >
      Save Changes
    </PrimaryButton>
  </DialogActions>
</GlassDialog>       

<GlassDialog open={fileUploadOpen} onClose={handleFileUploadClose}>
  <DialogTitle sx={{ 
    fontWeight: 'bold', 
    color: '#090446',
    display: 'flex',
    alignItems: 'center',
    gap: 1
  }}>
    <CloudUploadIcon fontSize="medium" />
    Upload Supporting Document
  </DialogTitle>
  <DialogContent>
    <Box sx={{ 
      mb: 3,
      p: 2,
      borderRadius: '12px',
      background: (theme) => alpha(theme.palette.primary.main, 0.05),
      border: '1px dashed',
      borderColor: (theme) => alpha(theme.palette.primary.main, 0.3)
    }}>
      <Typography variant="body1" sx={{ fontWeight: 'medium', mb: 1 }}>
        {selectedKpi?.name}
      </Typography>
      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
        Supporting documents help validate your KPI submission
      </Typography>
    </Box>

    <Box sx={{ mb: 3 }}>
      <input
        type="file"
        onChange={handleFileChange}
        disabled={uploading}
        style={{ display: 'none' }}
        id="file-upload"
        accept={ALLOWED_FILE_TYPES.map(ext => `.${ext}`).join(',')}
      />
      <label htmlFor="file-upload">
        <PrimaryButton
          component="span"
          startIcon={<CloudUploadIcon />}
          disabled={uploading}
          fullWidth
          sx={{
            py: 2,
            borderRadius: '12px',
            fontSize: '1rem'
          }}
        >
          Select File
        </PrimaryButton>
      </label>
      
      {file && (
        <Box sx={{ 
          mt: 2,
          p: 2,
          borderRadius: '8px',
          background: (theme) => alpha(theme.palette.success.main, 0.1),
          border: '1px solid',
          borderColor: (theme) => alpha(theme.palette.success.main, 0.3)
        }}>
          <Stack direction="row" alignItems="center" spacing={2}>
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
                {file.name}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {(file.size / 1024 / 1024).toFixed(2)} MB
              </Typography>
            </Box>
            <CheckCircleIcon color="success" />
          </Stack>
        </Box>
      )}
      
      <Box sx={{ 
        mt: 2,
        p: 2,
        borderRadius: '8px',
        background: (theme) => alpha(theme.palette.background.default, 0.5),
      }}>
        <Typography variant="caption" component="div" sx={{ 
          color: 'text.secondary',
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          mb: 0.5
        }}>
          <CheckCircleIcon fontSize="small" color="success" />
          Allowed file types: {ALLOWED_FILE_TYPES.join(', ')}
        </Typography>
        <Typography variant="caption" component="div" sx={{ 
          color: 'text.secondary',
          display: 'flex',
          alignItems: 'center',
          gap: 1
        }}>
          <CheckCircleIcon fontSize="small" color="success" />
          Maximum file size: {MAX_FILE_SIZE_MB}MB
        </Typography>
      </Box>
    </Box>

    {uploading && (
      <Box sx={{ mb: 2 }}>
        <LinearProgress 
          sx={{ 
            height: 8,
            borderRadius: 4,
            mb: 1
          }} 
        />
        <Typography variant="caption" sx={{ 
          color: 'text.secondary',
          display: 'block',
          textAlign: 'center'
        }}>
          Uploading your file...
        </Typography>
      </Box>
    )}
  </DialogContent>
  <DialogActions sx={{ p: 2 }}>
    <SecondaryButton 
      onClick={handleFileUploadClose} 
      disabled={uploading}
      sx={{ borderRadius: '8px' }}
    >
      Cancel
    </SecondaryButton>
    <PrimaryButton 
      onClick={handleUpload} 
      disabled={!file || uploading}
      startIcon={uploading ? null : <SaveIcon />}
      sx={{ borderRadius: '8px' }}
    >
      {uploading ? (
        <>
          <CircularProgress size={20} color="inherit" sx={{ mr: 1 }} />
          Uploading...
        </>
      ) : 'Upload Document'}
    </PrimaryButton>
  </DialogActions>
</GlassDialog>

        {/* Success/Error Messages */}
<Snackbar
  open={!!success}
  autoHideDuration={6000}
  onClose={handleCloseAlert}
  anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
>
  <Alert 
    onClose={handleCloseAlert} 
    severity="success"
    sx={{ 
      background: alpha('#4caf50', 0.95),
      color: 'white',
      backdropFilter: 'blur(10px)',
      borderRadius: '12px',
      boxShadow: '0 4px 20px rgba(76, 175, 80, 0.3)',
      width: '100%',
      '& .MuiAlert-icon': {
        color: 'white'
      }
    }}
    iconMapping={{
      success: <CheckCircleIcon fontSize="inherit" />
    }}
  >
    <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
      Success!
    </Typography>
    {success}
  </Alert>
</Snackbar>

<Snackbar
  open={!!error}
  autoHideDuration={6000}
  onClose={handleCloseAlert}
  anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
>
  <Alert 
    onClose={handleCloseAlert} 
    severity="error"
    sx={{ 
      background: alpha('#f44336', 0.95),
      color: 'white',
      backdropFilter: 'blur(10px)',
      borderRadius: '12px',
      boxShadow: '0 4px 20px rgba(244, 67, 54, 0.3)',
      width: '100%',
      '& .MuiAlert-icon': {
        color: 'white'
      }
    }}
    iconMapping={{
      error: <ErrorIcon fontSize="inherit" />
    }}
  >
    <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
      Error
    </Typography>
    {error}
  </Alert>
</Snackbar>
      </Box>
    </Box>
  );
};

export default DirectorateDashboard;