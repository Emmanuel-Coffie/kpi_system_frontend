import React, { useState, useEffect } from 'react';
import {
  Box, Grid, Card, CardContent, Typography,
  Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, IconButton,
  Select, MenuItem, FormControl, InputLabel,
  CircularProgress, Chip, Collapse, LinearProgress, styled
} from '@mui/material';
import {
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  ArrowDropDown as ArrowDropDownIcon
} from '@mui/icons-material';
import { kpiAPI } from '../api/api';

// Reuse the styled components from AdminDashboardView
const StatsCard = styled(Card)(({ theme }) => ({
  borderRadius: '16px',
  boxShadow: '0 4px 24px rgba(0, 0, 0, 0.08)',
  transition: 'all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)',
  background: 'white',
  border: 'none',
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  '&:hover': {
    transform: 'translateY(-4px)',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
  },
}));

const CustomSelect = styled(Select)(({ theme }) => ({
  '& .MuiOutlinedInput-notchedOutline': {
    borderColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: '12px',
  },
  '&:hover .MuiOutlinedInput-notchedOutline': {
    borderColor: 'rgba(9, 4, 70, 0.3)',
  },
  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
    borderColor: '#090446',
    borderWidth: '1px',
  },
}));

const StyledTableHead = styled(TableHead)(({ theme }) => ({
  '& .MuiTableCell-root': {
    fontWeight: 600,
    color: 'white',
    background: 'linear-gradient(45deg, #090446 0%, #1a237e 100%)',
    fontSize: '0.875rem',
    padding: '12px 16px',
    '&:first-of-type': {
      borderTopLeftRadius: '12px',
    },
    '&:last-of-type': {
      borderTopRightRadius: '12px',
    },
  },
}));

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  fontWeight: 500,
  color: theme.palette.text.primary,
  padding: '14px 16px',
  borderBottom: '1px solid rgba(0, 0, 0, 0.05)',
}));

const AdminActivityView = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [expandedDirectorates, setExpandedDirectorates] = useState({});
  const [expandedInitiatives, setExpandedInitiatives] = useState({});

  const toggleDirectorateExpand = (directorateId) => {
    setExpandedDirectorates(prev => ({
      ...prev,
      [directorateId]: !prev[directorateId]
    }));
  };

  const toggleInitiativeExpand = (initiativeId) => {
    setExpandedInitiatives(prev => ({
      ...prev,
      [initiativeId]: !prev[initiativeId]
    }));
  };

 const fetchActivityStats = async () => {
  try {
    setLoading(true);
    const response = await kpiAPI.getActivitySubmissions({
      year: selectedYear,
      month: selectedMonth
    });
    console.log("API Response:", response.data); // Add this line
    setStats(response.data);
    setExpandedDirectorates({});
    setExpandedInitiatives({});
  } catch (error) {
    console.error('Error fetching activity stats:', error);
    setStats([]);
  } finally {
    setLoading(false);
  }
};
  useEffect(() => {
    fetchActivityStats();
  }, [selectedMonth, selectedYear]);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="300px">
        <CircularProgress size={60} thickness={4} sx={{ color: '#090446' }} />
      </Box>
    );
  }

  if (!stats || stats.length === 0) {
    return (
      <Box 
        display="flex" 
        justifyContent="center" 
        alignItems="center" 
        minHeight="200px"
        sx={{ 
          background: 'rgba(9, 4, 70, 0.02)',
          borderRadius: '16px',
          border: '1px dashed rgba(9, 4, 70, 0.1)'
        }}
      >
        <Typography variant="h6" color="textSecondary">
          No activity data available for selected period
        </Typography>
      </Box>
    );
  }

  // Calculate overall submission rate
  const totalActivities = stats.reduce((sum, d) => sum + d.total_activities, 0);
  const submittedActivities = stats.reduce((sum, d) => sum + d.submitted_activities, 0);
  const submissionRate = totalActivities > 0 
    ? Math.round((submittedActivities / totalActivities) * 100) 
    : 0;

  return (
    <Box sx={{ px: 1 }}>
      {/* Filter Controls */}
      <Box mb={4} display="flex" gap={2} alignItems="center" flexWrap="wrap">
        <Typography variant="subtitle1" fontWeight={500} color="text.primary">
          Reporting Period:
        </Typography>
        <FormControl variant="outlined" size="small" sx={{ minWidth: 140 }}>
          <InputLabel sx={{ fontSize: '0.875rem' }}>Year</InputLabel>
          <CustomSelect
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            label="Year"
            IconComponent={ArrowDropDownIcon}
          >
            {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i).map(year => (
              <MenuItem key={year} value={year} sx={{ fontSize: '0.875rem' }}>
                {year}
              </MenuItem>
            ))}
          </CustomSelect>
        </FormControl>
        
        <FormControl variant="outlined" size="small" sx={{ minWidth: 160 }}>
          <InputLabel sx={{ fontSize: '0.875rem' }}>Month</InputLabel>
          <CustomSelect
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            label="Month"
            IconComponent={ArrowDropDownIcon}
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map(month => (
              <MenuItem key={month} value={month} sx={{ fontSize: '0.875rem' }}>
                {new Date(2000, month - 1, 1).toLocaleString('default', { month: 'long' })}
              </MenuItem>
            ))}
          </CustomSelect>
        </FormControl>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} md={4}>
          <StatsCard>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                TOTAL DIRECTORATES
              </Typography>
              <Typography variant="h3" fontWeight={700} color="#090446">
                {stats.length}
              </Typography>
            </CardContent>
          </StatsCard>
        </Grid>
        <Grid item xs={12} md={4}>
          <StatsCard>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                TOTAL INITIATIVES
              </Typography>
              <Typography variant="h3" fontWeight={700} color="#090446">
                {stats.reduce((sum, d) => sum + d.initiatives.length, 0)}
              </Typography>
            </CardContent>
          </StatsCard>
        </Grid>
        <Grid item xs={12} md={4}>
          <StatsCard>
            <CardContent>
              <Typography variant="subtitle2" color="textSecondary">
                SUBMISSION RATE
              </Typography>
              <Typography variant="h3" fontWeight={700} color="#090446">
                {submissionRate}%
              </Typography>
              <LinearProgress 
                variant="determinate" 
                value={submissionRate}
                sx={{ 
                  height: 8,
                  borderRadius: 4,
                  mt: 2,
                  background: 'rgba(9, 4, 70, 0.1)',
                  '& .MuiLinearProgress-bar': {
                    borderRadius: 4,
                    background: submissionRate === 100 ? 
                      'linear-gradient(90deg, #4caf50 0%, #2e7d32 100%)' : 
                      submissionRate > 50 ? 
                      'linear-gradient(90deg, #2196f3 0%, #0d47a1 100%)' : 
                      'linear-gradient(90deg, #f44336 0%, #c62828 100%)',
                  }
                }}
              />
            </CardContent>
          </StatsCard>
        </Grid>
      </Grid>

      {/* Directorates Table */}
      <TableContainer component={Paper} sx={{ borderRadius: '16px', overflow: 'hidden' }}>
        <Table>
          <StyledTableHead>
            <TableRow>
              <TableCell>DIRECTORATE</TableCell>
              <TableCell align="center">INITIATIVES</TableCell>
              <TableCell align="center">ACTIVITIES SUBMITTED</TableCell>
              <TableCell align="center">COMPLETION</TableCell>
              <TableCell align="right">ACTIONS</TableCell>
            </TableRow>
          </StyledTableHead>
          <TableBody>
            {stats.map((directorate) => (
              <React.Fragment key={directorate.directorate.id}>
                <TableRow hover>
                  <StyledTableCell sx={{ fontWeight: 600 }}>
                    {directorate.directorate.name}
                  </StyledTableCell>
                  <StyledTableCell align="center">
                    {directorate.initiatives.length}
                  </StyledTableCell>
                  <StyledTableCell align="center">
                    <Chip 
                      label={`${directorate.submitted_activities}/${directorate.total_activities}`}
                      sx={{
                        fontWeight: 600,
                        background: directorate.submitted_activities === directorate.total_activities ? 
                          'rgba(76, 175, 80, 0.1)' : 
                          directorate.submitted_activities > 0 ? 
                          'rgba(33, 150, 243, 0.1)' : 
                          'rgba(244, 67, 54, 0.1)',
                        color: directorate.submitted_activities === directorate.total_activities ? 
                          '#4caf50' : 
                          directorate.submitted_activities > 0 ? 
                          '#2196f3' : 
                          '#f44336',
                      }}
                    />
                  </StyledTableCell>
                  <StyledTableCell align="center">
                    <Box width="100%" maxWidth="200px" mx="auto">
                      <LinearProgress 
                        variant="determinate" 
                        value={directorate.total_activities > 0 ? 
                          (directorate.submitted_activities / directorate.total_activities) * 100 : 0}
                        sx={{ 
                          height: 8,
                          borderRadius: 4,
                          background: 'rgba(0, 0, 0, 0.05)',
                          '& .MuiLinearProgress-bar': {
                            borderRadius: 4,
                            background: directorate.submitted_activities === directorate.total_activities ? 
                              'linear-gradient(90deg, #4caf50 0%, #2e7d32 100%)' : 
                              directorate.submitted_activities > 0 ? 
                              'linear-gradient(90deg, #2196f3 0%, #0d47a1 100%)' : 
                              'linear-gradient(90deg, #f44336 0%, #c62828 100%)',
                          }
                        }}
                      />
                    </Box>
                  </StyledTableCell>
                  <StyledTableCell align="right">
                    <IconButton
                      onClick={() => toggleDirectorateExpand(directorate.directorate.id)}
                      aria-label="expand row"
                      size="small"
                      sx={{
                        color: 'text.secondary',
                        '&:hover': {
                          color: '#090446',
                        }
                      }}
                    >
                      {expandedDirectorates[directorate.directorate.id] ? (
                        <ExpandLessIcon />
                      ) : (
                        <ExpandMoreIcon />
                      )}
                    </IconButton>
                  </StyledTableCell>
                </TableRow>
                <TableRow>
                  <TableCell style={{ padding: 0 }} colSpan={5}>
                    <Collapse in={expandedDirectorates[directorate.directorate.id]} timeout="auto" unmountOnExit>
                      <Box m={3} mt={2}>
                        {/* Initiatives List */}
                                {/* Initiatives List */}
                                {directorate.initiatives.map((initiativeItem) => (
                                <React.Fragment key={`initiative-${initiativeItem.initiative.id}`}>
                                    <Box mb={3}>
                                    <Box 
                                        display="flex" 
                                        alignItems="center" 
                                        mb={1}
                                        onClick={(e) => {
                                        e.stopPropagation();
                                        toggleInitiativeExpand(initiativeItem.initiative.id);
                                        }}
                                        sx={{
                                        cursor: 'pointer',
                                        '&:hover': {
                                            backgroundColor: 'rgba(0, 0, 0, 0.02)',
                                            borderRadius: '8px'
                                        },
                                        padding: '8px'
                                        }}
                                    >
                                        <Typography variant="subtitle1" fontWeight={600} sx={{ flexGrow: 1 }}>
                                        {initiativeItem.initiative.title || 'Unnamed Initiative'}
                                        </Typography>
                                        <Chip 
                                        label={`${initiativeItem.submitted_count || 0}/${initiativeItem.activities?.length || 0}`}
                                        size="small"
                                        sx={{ 
                                            ml: 2,
                                            background: initiativeItem.submitted_count === initiativeItem.activities?.length ? 
                                            'rgba(76, 175, 80, 0.1)' : 
                                            initiativeItem.submitted_count > 0 ? 
                                            'rgba(33, 150, 243, 0.1)' : 
                                            'rgba(244, 67, 54, 0.1)',
                                            color: initiativeItem.submitted_count === initiativeItem.activities?.length ? 
                                            '#4caf50' : 
                                            initiativeItem.submitted_count > 0 ? 
                                            '#2196f3' : 
                                            '#f44336',
                                        }}
                                        />
                                        <IconButton
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            toggleInitiativeExpand(initiativeItem.initiative.id);
                                        }}
                                        size="small"
                                        sx={{ ml: 1 }}
                                        >
                                        {expandedInitiatives[initiativeItem.initiative.id] ? (
                                            <ExpandLessIcon fontSize="small" />
                                        ) : (
                                            <ExpandMoreIcon fontSize="small" />
                                        )}
                                        </IconButton>
                                    </Box>
                                    
                                    <Collapse in={expandedInitiatives[initiativeItem.initiative.id]} timeout="auto" unmountOnExit>
                                        <TableContainer component={Paper} sx={{ borderRadius: '12px', mb: 2 }}>
                                        <Table size="small">
                                            <TableHead>
                                            <TableRow sx={{ background: 'rgba(9, 4, 70, 0.02)' }}>
                                                <TableCell sx={{ fontWeight: 600 }}>ACTIVITY</TableCell>
                                                <TableCell align="center" sx={{ fontWeight: 600 }}>STATUS</TableCell>
                                            </TableRow>
                                            </TableHead>
                                            <TableBody>
                                            {initiativeItem.activities?.map((activity) => (
                                                <TableRow key={`activity-${activity.id}`} hover>
                                                <TableCell>{activity.name || 'Unnamed Activity'}</TableCell>
                                                <TableCell align="center">
                                                    {activity.is_submitted ? (
                                                    <Chip 
                                                        icon={<CheckCircleIcon color="success" />}
                                                        label="Submitted"
                                                        size="small"
                                                        sx={{
                                                        background: 'rgba(76, 175, 80, 0.1)',
                                                        color: '#2e7d32'
                                                        }}
                                                    />
                                                    ) : (
                                                    <Chip 
                                                        icon={<CancelIcon color="error" />}
                                                        label="Pending"
                                                        size="small"
                                                        sx={{
                                                        background: 'rgba(244, 67, 54, 0.1)',
                                                        color: '#c62828'
                                                        }}
                                                    />
                                                    )}
                                                </TableCell>
                                                </TableRow>
                                            ))}
                                            </TableBody>
                                        </Table>
                                        </TableContainer>
                                    </Collapse>
                                    </Box>
                                </React.Fragment>
                                ))}
                        
                      </Box>
                    </Collapse>
                  </TableCell>
                </TableRow>
              </React.Fragment>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default AdminActivityView;