import React, { useState, useEffect } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Box,
  Drawer,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  useMediaQuery,
  useTheme,
  Divider,
  Avatar,
  Tooltip,
} from '@mui/material';
import {
  Menu as MenuIcon,
  AccountCircle,
  Home,
  Forum,
  Book,
  Group,
  TrackChanges,
  Person,
  AdminPanelSettings,
  Logout,
  Close,
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, Link, useLocation } from 'react-router-dom';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [anchorEl, setAnchorEl] = useState(null);
  const [mobileDrawer, setMobileDrawer] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Shrink / solidify navbar on scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleMenu = (event) => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);

  const handleLogout = () => {
    logout();
    handleClose();
    navigate('/');
  };

  const toggleDrawer = (open) => (event) => {
    if (event.type === 'keydown' && (event.key === 'Tab' || event.key === 'Shift')) return;
    setMobileDrawer(open);
  };

  const menuItems = [
    { text: 'Home', icon: <Home />, path: '/' },
    { text: 'Post', icon: <Forum />, path: '/forum' },
    { text: 'Blog', icon: <Book />, path: '/blog' },
    { text: 'Groups', icon: <Group />, path: '/groups' },
    { text: 'Tracker', icon: <TrackChanges />, path: '/tracker' },
    ...(user?.role === 'admin'
      ? [{ text: 'Admin', icon: <AdminPanelSettings />, path: '/admin' }]
      : []),
  ];

  const isActive = (path) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  /* ─── Mobile Drawer ─────────────────────── */
  const drawer = (
    <Box
      sx={{
        width: 280,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: 'rgba(255,255,255,0.97)',
        backdropFilter: 'blur(20px)',
      }}
      role="presentation"
    >
      {/* Drawer Header */}
      <Box
        sx={{
          px: 3,
          py: 2.5,
          background: 'linear-gradient(135deg, #8B5FBF 0%, #FF80AB 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Typography
          variant="h6"
          sx={{
            color: 'white',
            fontWeight: 800,
            letterSpacing: '-0.01em',
            fontSize: '1.3rem',
          }}
        >
          MOM<span style={{ opacity: 0.75 }}>ents</span>
        </Typography>
        <IconButton onClick={toggleDrawer(false)} sx={{ color: 'white' }}>
          <Close />
        </IconButton>
      </Box>

      {/* User info strip */}
      {user && (
        <Box
          sx={{
            px: 3,
            py: 2,
            background: 'rgba(139,95,191,0.06)',
            borderBottom: '1px solid rgba(139,95,191,0.1)',
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
          }}
        >
          <Avatar
            sx={{
              width: 36,
              height: 36,
              background: 'linear-gradient(135deg, #8B5FBF, #FF80AB)',
              fontSize: '0.9rem',
              fontWeight: 700,
            }}
          >
            {user.name?.charAt(0)?.toUpperCase() || 'M'}
          </Avatar>
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 600, color: '#2D1B4E' }}>
              {user.name || 'Mama'}
            </Typography>
            <Typography variant="caption" sx={{ color: '#6B7280' }}>
              {user.email}
            </Typography>
          </Box>
        </Box>
      )}

      {/* Nav Links */}
      <List sx={{ flex: 1, px: 1.5, py: 1 }}>
        {menuItems.map((item) => (
          <ListItem
            button
            key={item.text}
            component={Link}
            to={item.path}
            onClick={toggleDrawer(false)}
            selected={isActive(item.path)}
            sx={{
              borderRadius: 2,
              mb: 0.5,
              transition: 'all 0.22s ease',
              '&:hover': {
                background: 'rgba(139,95,191,0.08)',
                transform: 'translateX(4px)',
              },
              '&.Mui-selected': {
                background: 'linear-gradient(135deg, rgba(139,95,191,0.15), rgba(255,128,171,0.1))',
                borderLeft: '3px solid #8B5FBF',
              },
            }}
          >
            <ListItemIcon
              sx={{
                minWidth: 36,
                color: isActive(item.path) ? '#8B5FBF' : '#6B7280',
              }}
            >
              {item.icon}
            </ListItemIcon>
            <ListItemText
              primary={item.text}
              primaryTypographyProps={{
                fontWeight: isActive(item.path) ? 700 : 500,
                color: isActive(item.path) ? '#8B5FBF' : '#2D1B4E',
                fontSize: '0.95rem',
              }}
            />
          </ListItem>
        ))}
      </List>

      {/* Drawer Footer */}
      <Box sx={{ p: 2, borderTop: '1px solid rgba(139,95,191,0.1)' }}>
        {user ? (
          <Button
            fullWidth
            variant="outlined"
            startIcon={<Logout />}
            onClick={handleLogout}
            sx={{
              borderRadius: 2,
              borderColor: 'rgba(139,95,191,0.4)',
              color: '#8B5FBF',
              '&:hover': { borderColor: '#8B5FBF', background: 'rgba(139,95,191,0.06)' },
            }}
          >
            Logout
          </Button>
        ) : (
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              fullWidth
              variant="outlined"
              component={Link}
              to="/login"
              onClick={toggleDrawer(false)}
              sx={{ borderRadius: 2, borderColor: 'rgba(139,95,191,0.4)', color: '#8B5FBF' }}
            >
              Login
            </Button>
            <Button
              fullWidth
              variant="contained"
              component={Link}
              to="/register"
              onClick={toggleDrawer(false)}
              sx={{ borderRadius: 2 }}
            >
              Join
            </Button>
          </Box>
        )}
      </Box>
    </Box>
  );

  /* ─── Main Render ───────────────────────── */
  return (
    <AppBar
      position="sticky"
      elevation={scrolled ? 4 : 0}
      sx={{
        top: 0,
        zIndex: 1100,
        transition: 'all 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
        background: scrolled
          ? 'rgba(100,55,160,0.96)'
          : 'rgba(139,95,191,0.88)',
        backdropFilter: 'blur(20px) saturate(200%)',
        WebkitBackdropFilter: 'blur(20px) saturate(200%)',
        borderBottom: scrolled
          ? '1px solid rgba(255,255,255,0.12)'
          : '1px solid rgba(255,255,255,0.2)',
        boxShadow: scrolled
          ? '0 8px 32px rgba(94,53,177,0.35)'
          : '0 4px 20px rgba(139,95,191,0.2)',
      }}
    >
      <Toolbar sx={{ py: scrolled ? 0.5 : 1, transition: 'padding 0.3s ease' }}>

        {/* Mobile: Hamburger */}
        {isMobile && (
          <>
            <IconButton
              edge="start"
              color="inherit"
              aria-label="menu"
              onClick={toggleDrawer(true)}
              sx={{
                mr: 1,
                '&:hover': {
                  background: 'rgba(255,255,255,0.15)',
                  transform: 'scale(1.1)',
                },
                transition: 'all 0.2s ease',
              }}
            >
              <MenuIcon />
            </IconButton>
            <Drawer
              anchor="left"
              open={mobileDrawer}
              onClose={toggleDrawer(false)}
              PaperProps={{
                sx: {
                  boxShadow: '8px 0 40px rgba(94,53,177,0.25)',
                  border: 'none',
                },
              }}
            >
              {drawer}
            </Drawer>
          </>
        )}

        {/* Brand Logo */}
        <Typography
          variant="h6"
          component="div"
          sx={{ flexGrow: 1 }}
        >
          <Link
            to="/"
            style={{ color: 'inherit', textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}
          >
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.5,
              }}
            >
              {/* Animated heart logo mark */}
              <Box
                sx={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  background: 'rgba(255,255,255,0.25)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.9rem',
                  animation: 'heartbeat 2.5s ease infinite',
                  mr: 0.5,
                }}
              >
                💜
              </Box>
              <Box component="span" sx={{ fontWeight: 800, letterSpacing: '-0.02em', fontSize: '1.25rem' }}>
                MOM
              </Box>
              <Box
                component="span"
                sx={{
                  fontWeight: 400,
                  opacity: 0.85,
                  fontSize: '1.25rem',
                  letterSpacing: '-0.01em',
                }}
              >
                ents
              </Box>
            </Box>
          </Link>
        </Typography>

        {/* Desktop Nav Links */}
        {!isMobile && (
          <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center' }}>
            {menuItems.map((item) => (
              <Button
                key={item.text}
                color="inherit"
                component={Link}
                to={item.path}
                startIcon={item.icon}
                sx={{
                  borderRadius: 3,
                  px: 1.5,
                  py: 0.75,
                  fontSize: '0.875rem',
                  fontWeight: isActive(item.path) ? 700 : 500,
                  background: isActive(item.path)
                    ? 'rgba(255,255,255,0.2)'
                    : 'transparent',
                  backdropFilter: isActive(item.path) ? 'blur(8px)' : 'none',
                  boxShadow: isActive(item.path)
                    ? 'inset 0 1px 0 rgba(255,255,255,0.3), 0 2px 8px rgba(0,0,0,0.1)'
                    : 'none',
                  transition: 'all 0.22s ease',
                  '&:hover': {
                    background: 'rgba(255,255,255,0.18)',
                    transform: 'translateY(-1px)',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
                  },
                  '& .MuiButton-startIcon': {
                    mr: 0.5,
                  },
                }}
              >
                {item.text}
              </Button>
            ))}
          </Box>
        )}

        {/* Auth Section */}
        <Box sx={{ ml: 1.5 }}>
          {user ? (
            <>
              <Tooltip title="Account" arrow>
                <IconButton
                  onClick={handleMenu}
                  color="inherit"
                  sx={{
                    p: 0.5,
                    '&:hover': {
                      background: 'rgba(255,255,255,0.15)',
                      transform: 'scale(1.08)',
                    },
                    transition: 'all 0.2s ease',
                  }}
                >
                  <Avatar
                    sx={{
                      width: 34,
                      height: 34,
                      background: 'linear-gradient(135deg, rgba(255,255,255,0.4), rgba(255,255,255,0.2))',
                      border: '2px solid rgba(255,255,255,0.6)',
                      fontSize: '0.85rem',
                      fontWeight: 700,
                      color: 'white',
                    }}
                  >
                    {user.name?.charAt(0)?.toUpperCase() || <AccountCircle />}
                  </Avatar>
                </IconButton>
              </Tooltip>

              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleClose}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                sx={{ mt: 1 }}
                PaperProps={{
                  sx: {
                    borderRadius: 3,
                    minWidth: 180,
                    overflow: 'visible',
                    boxShadow: '0 12px 40px rgba(139,95,191,0.25)',
                    border: '1px solid rgba(139,95,191,0.12)',
                    '&::before': {
                      content: '""',
                      position: 'absolute',
                      top: -6,
                      right: 16,
                      width: 12,
                      height: 12,
                      background: 'white',
                      transform: 'rotate(45deg)',
                      borderTop: '1px solid rgba(139,95,191,0.12)',
                      borderLeft: '1px solid rgba(139,95,191,0.12)',
                    },
                  },
                }}
              >
                <Box sx={{ px: 2, py: 1.5, borderBottom: '1px solid rgba(139,95,191,0.1)' }}>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#2D1B4E' }}>
                    {user.name || 'Mama'}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#6B7280' }}>
                    {user.email}
                  </Typography>
                </Box>
                <MenuItem onClick={() => { handleClose(); navigate('/profile'); }}>
                  <Person sx={{ mr: 1.5, fontSize: 18, color: '#8B5FBF' }} />
                  <Typography variant="body2" fontWeight={500}>Profile</Typography>
                </MenuItem>
                <Divider sx={{ my: 0.5 }} />
                <MenuItem onClick={handleLogout} sx={{ color: '#E53935' }}>
                  <Logout sx={{ mr: 1.5, fontSize: 18 }} />
                  <Typography variant="body2" fontWeight={500}>Logout</Typography>
                </MenuItem>
              </Menu>
            </>
          ) : (
            <Box sx={{ display: 'flex', gap: 1 }}>
              {!isMobile && (
                <Button
                  color="inherit"
                  component={Link}
                  to="/login"
                  sx={{
                    borderRadius: 3,
                    fontWeight: 500,
                    '&:hover': { background: 'rgba(255,255,255,0.15)' },
                  }}
                >
                  Login
                </Button>
              )}
              <Button
                variant="contained"
                component={Link}
                to="/register"
                sx={{
                  borderRadius: 3,
                  background: 'rgba(255,255,255,0.22)',
                  backdropFilter: 'blur(8px)',
                  border: '1px solid rgba(255,255,255,0.4)',
                  color: 'white',
                  fontWeight: 600,
                  boxShadow: 'none',
                  '&:hover': {
                    background: 'rgba(255,255,255,0.32)',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
                    transform: 'translateY(-1px)',
                  },
                }}
              >
                Join
              </Button>
            </Box>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;