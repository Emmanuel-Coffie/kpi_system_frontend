import React from 'react';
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
  ArrowDropDown as ArrowDropDownIcon,
  HelpOutline as HelpOutlineIcon
} from '@mui/icons-material';
import Tooltip from '@mui/material/Tooltip';


// Enhanced Card Styling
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
// Modern Select Input Styling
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

const ProgressBar = styled(LinearProgress)({
  transition: 'all 0.5s ease-in-out',
});

// Enhanced Table Styling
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

const AdminDashboardView = ({
  stats,
  loading,
  selectedMonth,
  selectedYear,
  onMonthChange,
  onYearChange,
  expandedDirectorates,
  onToggleExpand
}) => {
  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="300px">
        <CircularProgress size={60} thickness={4} sx={{ color: '#090446' }} />
      </Box>
    );
  }

  if (!stats || !stats.directorates) {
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
          No data available for selected period
        </Typography>
      </Box>
    );
  }

  const totalSubmitted = stats.directorates.reduce(
    (sum, d) => sum + d.submittedCount, 0
  );
const totalApplicable = stats.totalKPIs - (stats.nonApplicableKPIs || 0);
const submissionRate = totalApplicable > 0 
  ? Math.round((totalSubmitted / totalApplicable) * 100) 
  : 0;
  return (
    <Box sx={{ px: 1 }}>
      {/* Enhanced Filter Controls */}
      <Box mb={4} display="flex" gap={2} alignItems="center" flexWrap="wrap">
        <Typography variant="subtitle1" fontWeight={500} color="text.primary">
          Reporting Period:
        </Typography>
        <FormControl variant="outlined" size="small" sx={{ minWidth: 140 }}>
          <InputLabel sx={{ fontSize: '0.875rem' }}>Year</InputLabel>
          <CustomSelect
            value={selectedYear}
            onChange={(e) => onYearChange(e.target.value)}
            label="Year"
            IconComponent={ArrowDropDownIcon}
            MenuProps={{
              PaperProps: {
                sx: {
                  borderRadius: '12px',
                  marginTop: '8px',
                  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
                  '& .MuiMenuItem-root': {
                    padding: '8px 16px',
                    '&:hover': {
                      background: 'rgba(9, 4, 70, 0.08)',
                    },
                  },
                },
              },
            }}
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
            onChange={(e) => onMonthChange(e.target.value)}
            label="Month"
            IconComponent={ArrowDropDownIcon}
            MenuProps={{
              PaperProps: {
                sx: {
                  borderRadius: '12px',
                  marginTop: '8px',
                  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
                  '& .MuiMenuItem-root': {
                    padding: '8px 16px',
                    '&:hover': {
                      background: 'rgba(9, 4, 70, 0.08)',
                    },
                  },
                },
              },
            }}
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map(month => (
              <MenuItem key={month} value={month} sx={{ fontSize: '0.875rem' }}>
                {new Date(2000, month - 1, 1).toLocaleString('default', { month: 'long' })}
              </MenuItem>
            ))}
          </CustomSelect>
        </FormControl>
      </Box>

      {/* Enhanced Stats Cards */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} md={4}>
          <StatsCard>
            <CardContent sx={{ position: 'relative' }}>
              <Box display="flex" alignItems="center" mb={1}>
                <Box sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: '#090446',
                  mr: 1.5
                }} />
                <Typography variant="subtitle2" color="textSecondary">
                  TOTAL DIRECTORATES
                </Typography>
              </Box>
              <Typography variant="h3" fontWeight={700} color="#090446" sx={{ mb: 1 }}>
                {stats.totalDirectorates}
              </Typography>
              <LinearProgress 
                variant="determinate" 
                value={100}
                sx={{ 
                  height: 6, 
                  borderRadius: 3,
                  background: 'rgba(9, 4, 70, 0.1)',
                  '& .MuiLinearProgress-bar': {
                    background: 'linear-gradient(90deg, #090446 0%, #1a237e 100%)',
                    borderRadius: 3,
                  }
                }}
              />
            </CardContent>
          </StatsCard>
        </Grid>
        <Grid item xs={12} md={4}>
          <StatsCard>
            <CardContent sx={{ position: 'relative' }}>
              <Box display="flex" alignItems="center" mb={1}>
                <Box sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: '#090446',
                  mr: 1.5
                }} />
                <Typography variant="subtitle2" color="textSecondary">
                  TOTAL KPIs
                </Typography>
              </Box>
              <Typography variant="h3" fontWeight={700} color="#090446" sx={{ mb: 1 }}>
                {stats.totalKPIs}
              </Typography>
              <LinearProgress 
                variant="determinate" 
                value={100}
                sx={{ 
                  height: 6, 
                  borderRadius: 3,
                  background: 'rgba(9, 4, 70, 0.1)',
                  '& .MuiLinearProgress-bar': {
                    background: 'linear-gradient(90deg, #090446 0%, #1a237e 100%)',
                    borderRadius: 3,
                  }
                }}
              />
            </CardContent>
          </StatsCard>
        </Grid>
        <Grid item xs={12} md={4}>
          <StatsCard>
            <CardContent sx={{ position: 'relative' }}>
              <Box display="flex" alignItems="center" mb={1}>
                <Box sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: '#4caf50',
                  mr: 1.5
                }} />
                <Typography variant="subtitle2" color="textSecondary">
                  SUBMISSION RATE
                </Typography>
              </Box>
              <Typography variant="h3" fontWeight={700} color="#090446" sx={{ mb: 1 }}>
                {submissionRate}%
              </Typography>
              <LinearProgress 
                variant="determinate" 
                value={submissionRate}
                sx={{ 
                  height: 6, 
                  borderRadius: 3,
                  background: 'rgba(9, 4, 70, 0.1)',
                  '& .MuiLinearProgress-bar': {
                    background: submissionRate === 100 ? 
                      'linear-gradient(90deg, #4caf50 0%, #2e7d32 100%)' : 
                      submissionRate > 50 ? 
                      'linear-gradient(90deg, #2196f3 0%, #0d47a1 100%)' : 
                      'linear-gradient(90deg, #f44336 0%, #c62828 100%)',
                    borderRadius: 3,
                  }
                }}
              />
            </CardContent>
          </StatsCard>
        </Grid>
        <Grid item xs={12} md={4}>
  <StatsCard>
    <CardContent sx={{ position: 'relative' }}>
      <Box display="flex" alignItems="center" mb={1}>
        <Box sx={{
          width: 8,
          height: 8,
          borderRadius: '50%',
          background: '#9e9e9e',
          mr: 1.5
        }} />
        <Typography variant="subtitle2" color="textSecondary">
          NON-APPLICABLE KPIs
        </Typography>
      </Box>
      <Typography variant="h3" fontWeight={700} color="#090446" sx={{ mb: 1 }}>
        {stats.nonApplicableKPIs || 0}
      </Typography>
      <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
        {stats.nonApplicableKPIs ? `${Math.round((stats.nonApplicableKPIs / stats.totalKPIs) * 100)}% of total` : 'No non-applicable KPIs'}
      </Typography>
    </CardContent>
  </StatsCard>
</Grid>
      </Grid>

      {/* Enhanced Directorates Table */}
      <StatsCard>
        <TableContainer component={Paper} sx={{ 
          borderRadius: '16px',
          overflow: 'hidden',
          boxShadow: 'none',
          border: '1px solid rgba(0, 0, 0, 0.03)'
        }}>
          <Table>
            <StyledTableHead>
              <TableRow>
                <TableCell>DIRECTORATE</TableCell>
                <TableCell align="center">KPIs SUBMITTED</TableCell>
                <TableCell align="center">COMPLETION</TableCell>
                <TableCell align="right">ACTIONS</TableCell>
              </TableRow>
            </StyledTableHead>
            <TableBody>
              {stats.directorates.map((directorate) => (
                <React.Fragment key={directorate.id}>
                  <TableRow hover sx={{ 
                    '&:hover': { 
                      background: 'rgba(9, 4, 70, 0.02)',
                      '& .expand-icon': {
                        color: '#090446',
                      }
                    },
                    '&.MuiTableRow-root': {
                      '&:last-child td': {
                        borderBottom: 'none',
                      }
                    }
                  }}>
                    <StyledTableCell sx={{ fontWeight: 600 }}>
                      {directorate.name}
                    </StyledTableCell>
                    <StyledTableCell align="center">
                      <Chip 
                        label={`${directorate.submittedCount}/${directorate.totalCount}`}
                        sx={{
                          fontWeight: 600,
                          background: directorate.submittedCount === directorate.totalCount ? 
                            'rgba(76, 175, 80, 0.1)' : 
                            directorate.submittedCount > 0 ? 
                            'rgba(33, 150, 243, 0.1)' : 
                            'rgba(244, 67, 54, 0.1)',
                          color: directorate.submittedCount === directorate.totalCount ? 
                            '#4caf50' : 
                            directorate.submittedCount > 0 ? 
                            '#2196f3' : 
                            '#f44336',
                          border: 'none',
                          px: 1.5,
                          py: 0.5
                        }}
                      />
                    </StyledTableCell>
                    <StyledTableCell align="center">
                      <Box width="100%" maxWidth="200px" mx="auto">
                        <LinearProgress 
  variant="determinate" 
  value={
    (directorate.totalCount - directorate.nonApplicableCount) > 0 
      ? (directorate.submittedCount / (directorate.totalCount - directorate.nonApplicableCount)) * 100 
      : 0
  }
  sx={{ 
    height: 8, 
    borderRadius: 4,
    background: 'rgba(0, 0, 0, 0.05)',
    '& .MuiLinearProgress-bar': {
      borderRadius: 4,
      background: directorate.submittedCount === (directorate.totalCount - directorate.nonApplicableCount) ? 
        'linear-gradient(90deg, #4caf50 0%, #2e7d32 100%)' : 
        directorate.submittedCount > 0 ? 
        'linear-gradient(90deg, #2196f3 0%, #0d47a1 100%)' : 
        'linear-gradient(90deg, #f44336 0%, #c62828 100%)',
    }
  }}
/>
                      </Box>
                    </StyledTableCell>
                    <StyledTableCell align="right">
                      <IconButton
                        onClick={() => onToggleExpand(directorate.id)}
                        aria-label="expand row"
                        size="small"
                        className="expand-icon"
                        sx={{
                          color: 'text.secondary',
                          transition: 'color 0.2s ease',
                          '&:hover': {
                            background: 'rgba(9, 4, 70, 0.05)',
                          }
                        }}
                      >
                        {expandedDirectorates[directorate.id] ? (
                          <ExpandLessIcon />
                        ) : (
                          <ExpandMoreIcon />
                        )}
                      </IconButton>
                    </StyledTableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell style={{ padding: 0 }} colSpan={4}>
                      <Collapse in={expandedDirectorates[directorate.id]} timeout="auto" unmountOnExit>
                        <Box m={3} mt={2}>
                          <Typography variant="subtitle1" fontWeight={600} mb={2}>
                            KPIs for {directorate.name}
                          </Typography>
                          <Box display="flex" gap={2} mb={2} flexWrap="wrap">
  <Box display="flex" alignItems="center">
    <CheckCircleIcon color="success" fontSize="small" sx={{ mr: 0.5 }} />
    <Typography variant="caption">Submitted</Typography>
  </Box>
  <Box display="flex" alignItems="center">
    <CancelIcon color="error" fontSize="small" sx={{ mr: 0.5 }} />
    <Typography variant="caption">Pending</Typography>
  </Box>
  <Box display="flex" alignItems="center">
    <HelpOutlineIcon color="disabled" fontSize="small" sx={{ mr: 0.5 }} />
    <Typography variant="caption">Not Applicable</Typography>
  </Box>
</Box>
                          <TableContainer 
  component={Paper} 
  sx={{ 
    borderRadius: '12px',
    boxShadow: 'none',
    border: '1px solid rgba(0, 0, 0, 0.05)'
  }}
>
  <Table size="small">
    <TableHead>
      <TableRow sx={{ background: 'rgba(9, 4, 70, 0.02)' }}>
        <TableCell sx={{ fontWeight: 600 }}>KPI NAME</TableCell>
        <TableCell sx={{ fontWeight: 600 }}>UNIT</TableCell>
        <TableCell align="center" sx={{ fontWeight: 600 }}>STATUS</TableCell>
        <TableCell sx={{ fontWeight: 600 }}>NOTES</TableCell>
      </TableRow>
    </TableHead>
    <TableBody>
      {directorate.kpis.map((kpi) => (
        <TableRow 
          key={kpi.id} 
          hover
          sx={{
            '&:hover': {
              background: kpi.is_applicable === false 
                ? 'rgba(158, 158, 158, 0.03)' 
                : kpi.is_submitted 
                ? 'rgba(76, 175, 80, 0.03)' 
                : 'rgba(244, 67, 54, 0.03)'
            }
          }}
        >
          <TableCell>{kpi.predefined_kpi.name}</TableCell>
          <TableCell>{kpi.predefined_kpi.unit_of_measurement}</TableCell>
          <TableCell align="center">
            {kpi.is_applicable === false ? (
              <Tooltip title="Not applicable for this period">
                <Chip 
                  icon={<HelpOutlineIcon />}
                 
                  size="small"
                  sx={{
                    background: 'rgba(158, 158, 158, 0.1)',
                    color: '#616161'
                  }}
                />
              </Tooltip>
            ) : kpi.is_submitted ? (
              <Tooltip title="Submitted">
                <Chip 
                  icon={<CheckCircleIcon color="success" />}
                  
                  size="small"
                  sx={{
                    background: 'rgba(76, 175, 80, 0.1)',
                    color: '#2e7d32'
                  }}
                />
              </Tooltip>
            ) : (
              <Tooltip title="Not submitted">
                <Chip 
                  icon={<CancelIcon color="error" />}
                 
                  size="small"
                  sx={{
                    background: 'rgba(244, 67, 54, 0.1)',
                    color: '#c62828'
                  }}
                />
              </Tooltip>
            )}
          </TableCell>
          <TableCell>
            {kpi.is_applicable === false ? (
              <Typography variant="body2" color="text.secondary">
                Not Applicable for this period
              </Typography>
            ) : kpi.is_submitted ? (
              <Typography variant="body2" color="text.secondary">
                Submitted 
              </Typography>
            ) : (
              <Typography variant="body2" color="text.secondary">
                Awaiting submission
              </Typography>
            )}
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
</TableContainer>
                        </Box>
                      </Collapse>
                    </TableCell>
                  </TableRow>
                </React.Fragment>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </StatsCard>
    </Box>
  );
};

export default AdminDashboardView;