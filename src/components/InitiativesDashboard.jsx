import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { kpiAPI } from '../api/api';
import { useNavigate, Link } from 'react-router-dom';
import {
  Box,
  Snackbar,
  CircularProgress,
  Alert,
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  ListItemIcon,
  Grid,
  Card,
  CardContent,
  Chip,
  LinearProgress
} from '@mui/material';
import InitiativesList from './InitiativesList';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import ActivitiesTable from './ActivitiesTable';
import InsertChartIcon from '@mui/icons-material/InsertChart';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonIcon from '@mui/icons-material/Person';
import LockResetIcon from '@mui/icons-material/LockReset';
import PasswordResetDialog from './PasswordResetDialog';
import { styled, alpha } from '@mui/material/styles';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import ScheduleIcon from '@mui/icons-material/Schedule';
import PendingActionsIcon from '@mui/icons-material/PendingActions';
import ChecklistIcon from '@mui/icons-material/Checklist';
import CancelIcon from '@mui/icons-material/Cancel';
import AccessTimeIcon from '@mui/icons-material/AccessTime';

// Styled components to match DirectorateDashboard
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

// Add GlassCard styled component
const GlassCard = styled(Card)(({ theme }) => ({
  background: alpha(theme.palette.background.paper, 0.8),
  backdropFilter: 'blur(10px)',
  boxShadow: '0 4px 30px rgba(0, 0, 0, 0.1)',
  border: '1px solid rgba(255, 255, 255, 0.3)',
  borderRadius: '16px',
  padding: theme.spacing(1),
  width: '200px',
  height: '90px',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  transition: 'transform 0.3s ease',
  '&:hover': {
    transform: 'translateY(-5px)'
  }
}));

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const InitiativesDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [initiatives, setInitiatives] = useState([]);
  const [activities, setActivities] = useState([]);
  const [currentPeriod, setCurrentPeriod] = useState(null);
  const [selectedInitiative, setSelectedInitiative] = useState(null);
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [stats, setStats] = useState({
    totalInitiatives: 0,
    submittedInitiatives: 0,
    pendingInitiatives: 0,
    daysLeft: 0,
    hoursLeft: 0,
    minutesLeft: 0,
    isCloseToDeadline: false
  });
  const open = Boolean(anchorEl);
    const handleAvatarClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };


  const calculateTimeLeft = (endDate) => {
    if (!endDate) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
    
    const now = new Date();
    const diffTime = end - now;
    
    if (diffTime <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    
    const days = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diffTime % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diffTime % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diffTime % (1000 * 60)) / 1000);
    
    return { days, hours, minutes, seconds };
  };

  const CountdownDisplay = ({ days, hours, minutes, isCloseToDeadline }) => {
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
          {Math.floor(hours)}h {Math.floor(minutes)}m left
        </Typography>
      );
    }
    
    return (
      <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'error.main' }}>
        {Math.floor(minutes)}m left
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
        isCloseToDeadline: isClose
      }));
      
      return isClose || timeLeft.days === 1 ? 1000 : 60000;
    };
    
    const intervalTime = updateInterval();
    const interval = setInterval(updateInterval, intervalTime);
    
    return () => clearInterval(interval);
  }, [currentPeriod]);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      const periodResponse = await kpiAPI.getCurrentReportingPeriod();
      if (!periodResponse.data) {
        setCurrentPeriod(null);
        setLoading(false);
        return;
      }
      setCurrentPeriod(periodResponse.data);
      
      const directorateId = user.directorates[0].id;
      const response = await kpiAPI.getDirectorateInitiatives(directorateId, {
        year: periodResponse.data.year
      });
      
      setInitiatives(response.data);
      
      // Calculate initiative statistics
      const totalInitiatives = response.data.length;
      let submittedInitiatives = 0;
      
      // We need to check each initiative's activities to determine if it's fully submitted
      for (const initiative of response.data) {
        const activitiesResponse = await kpiAPI.getInitiativeActivities(initiative.id, {
          year: periodResponse.data.year,
          month: periodResponse.data.month
        });
        
        // Check if all activities have reports and are submitted
        const allActivitiesSubmitted = activitiesResponse.data.every(
          activity => activity.is_submitted
        );
        
        if (allActivitiesSubmitted) {
          submittedInitiatives++;
        }
      }
      
      const timeLeft = calculateTimeLeft(periodResponse.data.close_date);
      
      setStats({
        totalInitiatives,
        submittedInitiatives,
        pendingInitiatives: totalInitiatives - submittedInitiatives,
        daysLeft: timeLeft.days,
        hoursLeft: timeLeft.hours,
        minutesLeft: timeLeft.minutes,
        isCloseToDeadline: timeLeft.days < 3
      });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch initiatives');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.directorates?.length) {
      fetchData();
    }
  }, [user]);

  const handleSelectInitiative = async (initiative) => {
    try {
      setLoading(true);
      setSelectedInitiative(initiative);
      
      if (!currentPeriod) {
        throw new Error("No active reporting period");
      }
      
      const response = await kpiAPI.getInitiativeActivities(initiative.id, {
        year: currentPeriod.year,
        month: currentPeriod.month
      });
      
      setActivities(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch activities');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = (activity, newStatus) => {
    setActivities(prevActivities =>
      prevActivities.map(a =>
        a.id === activity.id
          ? { ...a, status: newStatus }
          : a
      )
    );
  };

  const handleSaveActivityReport = async (activityData) => {
    try {
      setLoading(true);
      
      const reportData = {
        status: activityData.status,
        challenges: activityData.challenges,
        way_forward: activityData.way_forward,
        is_submitted: true,
        year: currentPeriod.year,
        month: currentPeriod.month
      };

      let response;
      
      if (activityData.report_id) {
        response = await kpiAPI.updateActivityReport(
          activityData.report_id,
          reportData
        );
      } else {
        response = await kpiAPI.submitActivityReport(
          activityData.id,
          reportData
        );
      }

      setActivities(prevActivities =>
        prevActivities.map(activity =>
          activity.id === activityData.id
            ? {
                ...activity,
                ...response.data,
                report_id: response.data.id,
                is_submitted: true
              }
            : activity
        )
      );

      setSuccess('Activity report saved successfully!');
      return response;
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save activity report');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleCloseAlert = () => {
    setError('');
    setSuccess('');
  };

  return (
    <Box sx={{ 
      background: 'linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%)',
      minHeight: '100vh',
      pb: 4
    }}>
      {/* AppBar matching DirectorateDashboard */}
      <AppBar 
        position="sticky"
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
            to="/dashboard"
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
            startIcon={<InsertChartIcon />}
          >
            Go to KPIs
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
          </Box>
        </Toolbar>
      </AppBar>

      <PasswordResetDialog 
        open={passwordDialogOpen} 
        onClose={() => setPasswordDialogOpen(false)}
      />

<Box sx={{ px: 4, pt: 3 }}>
        {/* Stats Cards */}
        {currentPeriod && (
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
            
            {/* Initiatives Stats Cards */}
            <Grid item xs={12} sm={6} md={2}>
              <GlassCard>
                <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 1 }}>
                  <InsertChartIcon color="primary" sx={{ fontSize: 30, mb: 1 }} />
                  <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#090446' }}>
                    {stats.totalInitiatives}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', textAlign: 'center' }}>
                    Total Initiatives
                  </Typography>
                </CardContent>
              </GlassCard>
            </Grid>
            
            <Grid item xs={12} sm={6} md={2}>
              <GlassCard>
                <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', p: 1 }}>
                  <ChecklistIcon color="success" sx={{ fontSize: 30, mb: 1 }} />
                  <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'success.main' }}>
                    {stats.submittedInitiatives}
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
                    {stats.pendingInitiatives}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary', textAlign: 'center' }}>
                    Pending
                  </Typography>
                </CardContent>
              </GlassCard>
            </Grid>
          </Grid>
        )}

        {!selectedInitiative ? (
        <InitiativesList 
            initiatives={initiatives} 
            currentPeriod={currentPeriod} 
            onSelectInitiative={handleSelectInitiative}
            loading={loading}
        />
        ) : (
            <Box sx={{ 
                position: 'fixed',
                top: 64, // Height of AppBar
                left: 0,
                right: 0,
                bottom: 0,
                zIndex: (theme) => theme.zIndex.drawer,
                overflow: 'hidden'
            }}>
            <ActivitiesTable 
            activities={activities}
            currentPeriod={currentPeriod}
            selectedInitiative={selectedInitiative}
            onBack={() => setSelectedInitiative(null)}
            onStatusChange={handleStatusChange}
            onSaveReport={handleSaveActivityReport}
            loading={loading}
            />
        </Box>
        )}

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

export default InitiativesDashboard;