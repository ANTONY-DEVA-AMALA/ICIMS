import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Box,
  useMediaQuery,
  useTheme,
  Divider,
  Tooltip,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard,
  Person,
  Work,
  Business,
  AdminPanelSettings,
  Logout,
  Login,
  PersonAdd,
  Assignment,
  Assessment,
  Home as HomeIcon,
  Info as InfoIcon,
  ContactMail as ContactIcon,
} from '@mui/icons-material';

const Navbar = () => {
  const { user, isAuthenticated, logout, isStudent, isCompany, isAdmin } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [anchorEl, setAnchorEl] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleLogout = async () => {
    handleMenuClose();
    await logout();
    navigate('/');
  };

  // ✅ FIXED: Get the correct profile path based on user role
  const getProfilePath = () => {
    if (isStudent) return '/student/profile';
    if (isCompany) return '/company/profile';
    if (isAdmin) return '/admin/profile'; // Note: Admin might not have profile page, so redirect to dashboard
    return '/';
  };

  // ✅ FIXED: Get dashboard link
  const getDashboardLink = () => {
    if (isStudent) return '/student/dashboard';
    if (isCompany) return '/company/dashboard';
    if (isAdmin) return '/admin/dashboard';
    return '/';
  };

  const getNavItems = () => {
    if (isStudent) {
      return [
        { text: 'Dashboard', icon: <Dashboard />, path: '/student/dashboard' },
        { text: 'Profile', icon: <Person />, path: '/student/profile' },
        { text: 'Opportunities', icon: <Work />, path: '/student/opportunities' },
        { text: 'Applications', icon: <Assignment />, path: '/student/applications' },
      ];
    }
    if (isCompany) {
      return [
        { text: 'Dashboard', icon: <Dashboard />, path: '/company/dashboard' },
        { text: 'Profile', icon: <Business />, path: '/company/profile' },
        { text: 'Post Job', icon: <Work />, path: '/company/post-opportunity' },
        { text: 'Manage Jobs', icon: <Assignment />, path: '/company/manage-opportunities' },
      ];
    }
    if (isAdmin) {
      return [
        { text: 'Dashboard', icon: <Dashboard />, path: '/admin/dashboard' },
        { text: 'Users', icon: <Person />, path: '/admin/users' },
        { text: 'Verify Companies', icon: <Business />, path: '/admin/verify-companies' },
        { text: 'Opportunities', icon: <Work />, path: '/admin/opportunities' },
        { text: 'Reports', icon: <Assessment />, path: '/admin/reports' },
      ];
    }
    return [];
  };

  const drawer = (
    <Box sx={{ width: 250 }}>
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography
          variant="h6"
          component={Link}
          to="/"
          sx={{
            textDecoration: 'none',
            color: 'primary.main',
            fontWeight: 700,
          }}
        >
          ICIMS
        </Typography>
        <IconButton onClick={handleDrawerToggle}>
          <MenuIcon />
        </IconButton>
      </Box>
      <Divider />
      <List>
        {getNavItems().map((item) => (
          <ListItem
            button
            key={item.text}
            onClick={() => {
              navigate(item.path);
              handleDrawerToggle();
            }}
          >
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText primary={item.text} />
          </ListItem>
        ))}
        {isAuthenticated && (
          <>
            <Divider />
            <ListItem button onClick={handleLogout}>
              <ListItemIcon>
                <Logout />
              </ListItemIcon>
              <ListItemText primary="Logout" />
            </ListItem>
          </>
        )}
      </List>
    </Box>
  );

  return (
    <>
      <AppBar position="sticky" color="default" elevation={1}>
        <Toolbar>
          {isMobile && isAuthenticated && (
            <IconButton
              edge="start"
              color="inherit"
              aria-label="menu"
              onClick={handleDrawerToggle}
              sx={{ mr: 2 }}
            >
              <MenuIcon />
            </IconButton>
          )}

          <Typography
            variant="h6"
            component={Link}
            to="/"
            sx={{
              flexGrow: 1,
              textDecoration: 'none',
              color: 'primary.main',
              fontWeight: 700,
            }}
          >
            ICIMS
          </Typography>

          {!isMobile && (
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              {/* Public Navigation */}
              <Button component={Link} to="/" color="inherit" startIcon={<HomeIcon />}>
                Home
              </Button>
              <Button component={Link} to="/about" color="inherit" startIcon={<InfoIcon />}>
                About
              </Button>
              <Button component={Link} to="/contact" color="inherit" startIcon={<ContactIcon />}>
                Contact
              </Button>

              {!isAuthenticated ? (
                <>
                  <Button component={Link} to="/login" color="inherit" startIcon={<Login />}>
                    Login
                  </Button>
                  <Button
                    component={Link}
                    to="/register"
                    variant="contained"
                    color="primary"
                    startIcon={<PersonAdd />}
                  >
                    Register
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    component={Link}
                    to={getDashboardLink()}
                    color="inherit"
                    startIcon={<Dashboard />}
                  >
                    Dashboard
                  </Button>
                  
                  {/* ✅ FIXED: Profile Avatar with correct link */}
                  <Tooltip title="Profile">
                    <IconButton
                      onClick={handleMenuOpen}
                      color="inherit"
                      size="small"
                      sx={{ ml: 1 }}
                    >
                      <Avatar 
                        sx={{ 
                          width: 32, 
                          height: 32,
                          bgcolor: 'primary.main',
                          cursor: 'pointer'
                        }}
                      >
                        {user?.email?.charAt(0).toUpperCase() || 'U'}
                      </Avatar>
                    </IconButton>
                  </Tooltip>
                  
                  <Menu
                    anchorEl={anchorEl}
                    open={Boolean(anchorEl)}
                    onClose={handleMenuClose}
                    transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                    anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                  >
                    {/* ✅ FIXED: Profile menu item with correct path */}
                    <MenuItem 
                      onClick={() => {
                        handleMenuClose();
                        navigate(getProfilePath());
                      }}
                    >
                      <ListItemIcon>
                        <Person fontSize="small" />
                      </ListItemIcon>
                      <ListItemText>Profile</ListItemText>
                    </MenuItem>
                    
                    <MenuItem 
                      onClick={() => {
                        handleMenuClose();
                        navigate(getDashboardLink());
                      }}
                    >
                      <ListItemIcon>
                        <Dashboard fontSize="small" />
                      </ListItemIcon>
                      <ListItemText>Dashboard</ListItemText>
                    </MenuItem>
                    
                    <Divider />
                    
                    <MenuItem onClick={handleLogout}>
                      <ListItemIcon>
                        <Logout fontSize="small" />
                      </ListItemIcon>
                      <ListItemText>Logout</ListItemText>
                    </MenuItem>
                  </Menu>
                </>
              )}
            </Box>
          )}
        </Toolbar>
      </AppBar>

      {/* Mobile Drawer */}
      <Drawer
        anchor="left"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        sx={{
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: 250 },
        }}
      >
        {drawer}
      </Drawer>
    </>
  );
};

export default Navbar;