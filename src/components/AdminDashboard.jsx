import React, { useState, useEffect } from 'react';
import { useTheme } from '@mui/material/styles';
import { 
  Drawer, List, ListItem, ListItemIcon, ListItemText, 
  Divider, Tooltip, styled, Avatar, IconButton, Typography, Box,
  Menu, MenuItem, Badge
} from '@mui/material';
import { AppBar, Toolbar } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import LogoutIcon from '@mui/icons-material/Logout';
import { 
  Dashboard as DashboardIcon, 
  Settings as SettingsIcon,
} from '@mui/icons-material';
import { kpiAPI } from '../api/api';
import { useAuth } from '../context/AuthContext';
import AdminReportingPeriod from './AdminReportingPeriod';
import AdminDashboardView from './AdminDashboardView';
import AdminActivityView from './AdminActivityView';
import ListIcon from '@mui/icons-material/List';
import AssessmentIcon from '@mui/icons-material/Assessment';
import DirectorateReports from './DirectorateReports';

const drawerWidth = 280;

const LightAppBar = styled(AppBar)(({ theme }) => ({
  background: '#ffffff',
  color: theme.palette.text.primary,
  boxShadow: '0 2px 10px rgba(0, 0, 0, 0.05)',
  borderBottom: '1px solid rgba(0, 0, 0, 0.05)',
  zIndex: theme.zIndex.drawer + 1,
}));

const DarkDrawer = styled(Drawer)(({ theme }) => ({
  width: drawerWidth,
  flexShrink: 0,
  '& .MuiDrawer-paper': {
    width: drawerWidth,
    background: 'linear-gradient(180deg, #090446 0%, #1a0d6b 100%)',
    color: 'white',
    borderRight: 'none',
    height: '100vh', 
    position: 'fixed', 
  },
}));

const LogoContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: theme.spacing(0, 2),
  height: '64px',
  borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
}));

const NavItem = styled(ListItem, {
  shouldForwardProp: (prop) => prop !== 'selected',
})(({ theme, selected }) => ({
  borderRadius: '8px',
  margin: theme.spacing(0.5, 2),
  padding: theme.spacing(1.5, 2),
  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  '&.Mui-selected': {
    background: 'rgba(255, 255, 255, 0.15)',
    '& .MuiListItemIcon-root': {
      color: '#ffffff',
    },
    '&::after': {
      content: '""',
      position: 'absolute',
      right: 0,
      top: '50%',
      transform: 'translateY(-50%)',
      height: '60%',
      width: '4px',
      background: '#ffffff',
      borderRadius: '4px 0 0 4px',
    },
  },
  '&:hover': {
    background: 'rgba(255, 255, 255, 0.1)',
    transform: 'translateX(5px)',
  },
}));

const NavIcon = styled(ListItemIcon)(({ theme }) => ({
  minWidth: '40px',
  color: 'rgba(255, 255, 255, 0.8)',
}));

const UserMenu = styled(Menu)(({ theme }) => ({
  '& .MuiPaper-root': {
    width: 200,
    marginTop: theme.spacing(1),
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
    borderRadius: '8px',
  },
}));

const UserMenuItem = styled(MenuItem)(({ theme }) => ({
  '&:hover': {
    background: 'rgba(9, 4, 70, 0.1)',
  },
}));

const AdminDashboard = () => {
  const theme = useTheme();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [directorateStats, setDirectorateStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [expandedDirectorates, setExpandedDirectorates] = useState({});
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const toggleDirectorateExpand = (directorateId) => {
    setExpandedDirectorates(prev => ({
      ...prev,
      [directorateId]: !prev[directorateId]
    }));
  };

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await kpiAPI.getAdminKPISubmissions({
        year: selectedYear,
        month: selectedMonth
      });

      const stats = {
        totalDirectorates: response.data.data.length,
        totalKPIs: response.data.data.reduce((sum, d) => sum + d.total_count, 0),
        nonApplicableKPIs: response.data.non_applicable_kpis,
        directorates: response.data.data.map(directorate => ({
          ...directorate.directorate,
          kpis: directorate.kpis,
          submittedCount: directorate.submitted_count,
          totalCount: directorate.total_count,
          nonApplicableCount: directorate.non_applicable_count
        }))
      };

      setDirectorateStats(stats);
    } catch (error) {
      console.error('Error fetching stats:', error);
      setError('Failed to load dashboard data. Please try again.');
      setDirectorateStats({
        totalDirectorates: 0,
        totalKPIs: 0,
        nonApplicableKPIs: 0,
        directorates: []
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
  }, [selectedMonth, selectedYear]);

  const drawer = (
    <div>
      <LogoContainer>
        <Typography variant="h6" noWrap sx={{ fontWeight: 600 }}>
          KPI Portal
        </Typography>
      </LogoContainer>
      <List sx={{ mt: 2 }}>
        <NavItem 
          button 
          selected={activeTab === 'dashboard'} 
          onClick={() => setActiveTab('dashboard')}
        >
          <NavIcon>
            <DashboardIcon />
          </NavIcon>
          <ListItemText 
            primary=" KPI Dashboard" 
            primaryTypographyProps={{
              fontWeight: activeTab === 'dashboard' ? 600 : 'normal',
            }}
          />
        </NavItem>
        <NavItem 
          button 
          selected={activeTab === 'activities'}
          onClick={() => setActiveTab('activities')}
        >
          <NavIcon>
            <ListIcon />
          </NavIcon>
          <ListItemText 
            primary="Activity Tracking" 
            primaryTypographyProps={{
              fontWeight: activeTab === 'activities' ? 600 : 'normal',
            }}
          />
        </NavItem>
        <NavItem 
          button 
          selected={activeTab === 'reports'}
          onClick={() => setActiveTab('reports')}
        >
          <NavIcon>
            <AssessmentIcon />
          </NavIcon>
          <ListItemText 
            primary="Reports" 
            primaryTypographyProps={{
              fontWeight: activeTab === 'reports' ? 600 : 'normal',
            }}
          />
        </NavItem>
        <NavItem 
          button 
          selected={activeTab === 'reporting'}
          onClick={() => setActiveTab('reporting')}
        >
          <NavIcon>
            <SettingsIcon />
          </NavIcon>
          <ListItemText 
            primary="Reporting Settings" 
            primaryTypographyProps={{
              fontWeight: activeTab === 'reporting' ? 600 : 'normal',
            }}
          />
        </NavItem>
      </List>
    </div>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      <LightAppBar position="fixed">
        <Toolbar>
          <IconButton
            edge="start"
            color="inherit"
            aria-label="open drawer"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { md: 'none' }, color: 'text.primary' }}
          >
            <MenuIcon />
          </IconButton>
          
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <img 
              src="/LOGOECG.png" 
              alt="Company Logo" 
              style={{ height: '32px', marginRight: '16px' }} 
            />
            <Typography variant="h6" noWrap component="div" sx={{ fontWeight: 600 }}>
              Admin Dashboard
            </Typography>
          </Box>
          
          <Box sx={{ flexGrow: 1 }} />
          
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <IconButton
              onClick={handleMenuOpen}
              size="small"
              sx={{ ml: 2 }}
              aria-controls={open ? 'account-menu' : undefined}
              aria-haspopup="true"
              aria-expanded={open ? 'true' : undefined}
            >
              <Badge
                overlap="circular"
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                variant="dot"
                color="success"
              >
                <Avatar 
                  sx={{ width: 36, height: 36, bgcolor: '#090446' }}
                  alt={user?.username}
                  src="/static/images/avatar/1.jpg"
                />
              </Badge>
            </IconButton>
          </Box>
        </Toolbar>
      </LightAppBar>

      <UserMenu
        anchorEl={anchorEl}
        open={open}
        onClose={handleMenuClose}
        onClick={handleMenuClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <Box sx={{ px: 2, py: 1 }}>
          <Typography variant="subtitle1" fontWeight={600}>
            {user?.username}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {user?.email}
          </Typography>
        </Box>
        <Divider />
        <UserMenuItem onClick={logout}>
          <ListItemIcon>
            <LogoutIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Logout</ListItemText>
        </UserMenuItem>
      </UserMenu>

      <Box
        component="nav"
        sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
        aria-label="mailbox folders"
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true,
          }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { 
              boxSizing: 'border-box', 
              width: drawerWidth,
              background: '#090446',
            },
          }}
        >
          {drawer}
        </Drawer>
        <DarkDrawer
          variant="permanent"
          sx={{
            display: { xs: 'none', md: 'block' },
          }}
          open
        >
          {drawer}
        </DarkDrawer>
      </Box>

      <Box component="main" sx={{ flexGrow: 1, p: 3, width: { md: `calc(100% - ${drawerWidth}px)` } }}>
        <Toolbar />
        {activeTab === 'dashboard' ? (
          <AdminDashboardView 
            stats={directorateStats} 
            loading={loading}
            error={error}
            selectedMonth={selectedMonth}
            selectedYear={selectedYear}
            onMonthChange={setSelectedMonth}
            onYearChange={setSelectedYear}
            expandedDirectorates={expandedDirectorates}
            onToggleExpand={toggleDirectorateExpand}
          />
        ) : activeTab === 'activities' ? (
          <AdminActivityView />
        ) : activeTab === 'reports' ? (
          <DirectorateReports />
        ) : (
          <AdminReportingPeriod />
        )}
      </Box>
    </Box>
  );
};

export default AdminDashboard;