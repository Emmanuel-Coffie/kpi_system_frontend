import React from 'react';
import {
  Box,
  Typography,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  Chip,
  Paper,
  LinearProgress,
  styled,alpha,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

// Styled components for enhanced visuals
const StatusCard = styled(Card)(({ theme, progress }) => ({
  position: 'relative',
  cursor: 'pointer',
  borderRadius: '12px',
  overflow: 'hidden',
  transition: 'all 0.3s ease',
  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
  background: theme.palette.background.paper,
  '&:hover': {
    transform: 'translateY(-5px)',
    boxShadow: '0 8px 30px rgba(0, 0, 0, 0.12)'
  },
  '&::before': {
    content: '""',
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: '6px',
    backgroundColor: progress === 100 ? '#4caf50' : progress >= 50 ? '#ffc107' : '#f44336',
    transition: 'background-color 0.3s ease'
  }
}));

const GlowEffect = styled('div')(({ theme, progress }) => ({
  position: 'absolute',
  width: '100%',
  height: '100%',
  top: 0,
  left: 0,
  background: progress === 100 
    ? 'radial-gradient(circle at center, rgba(76, 175, 80, 0.1) 0%, transparent 70%)' 
    : progress >= 50 
      ? 'radial-gradient(circle at center, rgba(255, 193, 7, 0.1) 0%, transparent 70%)' 
      : 'radial-gradient(circle at center, rgba(244, 67, 54, 0.1) 0%, transparent 70%)',
  opacity: 0,
  transition: 'opacity 0.3s ease',
  pointerEvents: 'none',
  [`${StatusCard}:hover &`]: {
    opacity: 1
  }
}));

const ProgressBar = styled(LinearProgress)(({ theme, progress }) => ({
  height: 8,
  borderRadius: 4,
  backgroundColor: theme.palette.grey[200],
  '& .MuiLinearProgress-bar': {
    borderRadius: 4,
    backgroundColor: progress === 100 ? '#4caf50' : progress >= 50 ? '#ffc107' : '#f44336',
    transition: 'background-color 0.5s ease'
  }
}));

const StatusChip = styled(Chip)(({ theme, progress }) => ({
  fontWeight: 'bold',
  backgroundColor: progress === 100 
    ? alpha(theme.palette.success.main, 0.1) 
    : progress >= 50 
      ? alpha(theme.palette.warning.main, 0.1) 
      : alpha(theme.palette.error.main, 0.1),
  color: progress === 100 
    ? theme.palette.success.dark 
    : progress >= 50 
      ? theme.palette.warning.dark 
      : theme.palette.error.dark,
  border: `1px solid ${progress === 100 
    ? theme.palette.success.light 
    : progress >= 50 
      ? theme.palette.warning.light 
      : theme.palette.error.light}`,
  transition: 'all 0.3s ease'
}));

const InitiativesList = ({ initiatives, currentPeriod, onSelectInitiative, loading }) => {
  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
        <CircularProgress size={60} thickness={4} sx={{ color: '#090446' }} />
      </Box>
    );
  }

  if (!currentPeriod) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Alert severity="info" sx={{ 
          borderRadius: '12px',
          background: 'rgba(2, 136, 209, 0.1)',
          color: '#0288d1',
          border: '1px solid rgba(2, 136, 209, 0.2)'
        }}>
          No active reporting period. Please check back later.
        </Alert>
      </Box>
    );
  }

  return (
    <>
      <Typography variant="h4" sx={{ 
        fontWeight: 'bold', 
        mb: 3,
        color: '#090446',
        textShadow: '0 2px 4px rgba(9, 4, 70, 0.1)',
        position: 'relative',
        '&::after': {
          content: '""',
          position: 'absolute',
          bottom: -8,
          left: 0,
          width: '60px',
          height: '4px',
          background: 'linear-gradient(90deg, #090446 0%, #2196f3 100%)',
          borderRadius: '2px'
        }
      }}>
        Initiatives for  {currentPeriod.year}
      </Typography>
      
      {initiatives.length > 0 ? (
        <Paper sx={{ 
          p: 3, 
          borderRadius: '16px',
          background: 'rgba(255, 255, 255, 0.8)',
          backdropFilter: 'blur(10px)',
          boxShadow: '0 8px 32px rgba(9, 4, 70, 0.1)',
          border: '1px solid rgba(255, 255, 255, 0.3)'
        }}>
          <Box sx={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', 
            gap: 3 
          }}>
            {initiatives.map(initiative => {
              const totalActivities = initiative.activities_count || 0;
              const reportedActivities = initiative.reported_activities_count || 0;
              const progress = totalActivities > 0 ? (reportedActivities / totalActivities) * 100 : 0;
              
              return (
                <StatusCard 
                  key={initiative.id}
                  progress={progress}
                  onClick={() => onSelectInitiative(initiative)}
                >
                  <GlowEffect progress={progress} />
                  <CardContent sx={{ 
                    position: 'relative',
                    zIndex: 1,
                    p: 3,
                    '&:last-child': { pb: 3 }
                  }}>
                    <Typography variant="h6" sx={{ 
                      fontWeight: 'bold', 
                      mb: 1.5,
                      color: '#090446',
                      display: 'flex',
                      alignItems: 'center'
                    }}>
                      {initiative.title}
                      {progress === 100 && (
                        <CheckCircleIcon 
                          sx={{ 
                            color: '#4caf50', 
                            ml: 1,
                            fontSize: '1.2rem'
                          }} 
                        />
                      )}
                    </Typography>
                    
                    {/* Progress bar showing reported activities */}
                    <Box sx={{ mb: 2 }}>
                      <Box sx={{ 
                        display: 'flex', 
                        justifyContent: 'space-between',
                        mb: 0.5
                      }}>
                        <Typography variant="caption" sx={{ 
                          fontWeight: 'bold',
                          color: progress === 100 
                            ? 'success.main' 
                            : progress >= 50 
                              ? 'warning.main' 
                              : 'error.main'
                        }}>
                          {Math.round(progress)}% Complete
                        </Typography>
                        <Typography variant="caption" sx={{ 
                          fontWeight: 'bold',
                          color: 'text.secondary'
                        }}>
                          {reportedActivities}/{totalActivities} reported
                        </Typography>
                      </Box>
                      <ProgressBar 
                        variant="determinate" 
                        value={progress}
                        progress={progress}
                      />
                    </Box>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <StatusChip 
                        label={`${totalActivities} activities`}
                        size="small"
                        progress={progress}
                      />
                      <Typography variant="caption" sx={{ 
                        color: 'text.secondary',
                        fontStyle: 'italic'
                      }}>
                        Click to view details
                      </Typography>
                    </Box>
                  </CardContent>
                </StatusCard>
              );
            })}
          </Box>
        </Paper>
      ) : (
        <Alert severity="info" sx={{ 
          borderRadius: '12px',
          background: 'rgba(2, 136, 209, 0.1)',
          color: '#0288d1',
          border: '1px solid rgba(2, 136, 209, 0.2)'
        }}>
          No initiatives found for the current reporting period
        </Alert>
      )}
    </>
  );
};

export default InitiativesList;