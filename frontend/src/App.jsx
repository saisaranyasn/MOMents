import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme, alpha } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AuthProvider, useAuth } from './context/AuthContext';
import './App.css';

// Import components
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import Chatbot from './components/common/Chatbot';
import Home from './pages/Home';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import ForgotPassword from './components/auth/ForgotPassword';
import ResetPassword from './components/auth/ResetPassword';
import Forum from './pages/Forum';
import Blog from './pages/Blog';
import Groups from './pages/Groups';
import Tracker from './pages/Tracker';
import Profile from './pages/Profile';
import AdminDashboard from './pages/AdminDashboard';

// ── Advanced MUI Theme ────────────────────────
const theme = createTheme({
  palette: {
    primary: {
      main: '#8B5FBF',
      light: '#B39DDB',
      dark: '#5E35B1',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#FF80AB',
      light: '#FFB2DD',
      dark: '#F50057',
      contrastText: '#FFFFFF',
    },
    background: {
      default: '#F8F4FF',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#2D1B4E',
      secondary: '#6B7280',
    },
    divider: 'rgba(139,95,191,0.15)',
    error:   { main: '#E53935' },
    success: { main: '#43A047' },
    warning: { main: '#FB8C00' },
    info:    { main: '#039BE5' },
  },

  typography: {
    fontFamily: '"Poppins", "Inter", "Roboto", sans-serif',
    h1: { fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.1 },
    h2: { fontWeight: 700, letterSpacing: '-0.025em', lineHeight: 1.15 },
    h3: { fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.2 },
    h4: { fontWeight: 700, letterSpacing: '-0.015em' },
    h5: { fontWeight: 600, letterSpacing: '-0.01em' },
    h6: { fontWeight: 600 },
    subtitle1: { fontWeight: 500, lineHeight: 1.5 },
    subtitle2: { fontWeight: 500, lineHeight: 1.5 },
    body1: { lineHeight: 1.7 },
    body2: { lineHeight: 1.65 },
    button: { fontWeight: 600, letterSpacing: '0.01em' },
    caption: { letterSpacing: '0.04em' },
    overline: { fontWeight: 600, letterSpacing: '0.1em' },
  },

  shape: { borderRadius: 12 },

  shadows: [
    'none',
    '0 2px 8px rgba(139,95,191,0.10)',
    '0 4px 16px rgba(139,95,191,0.13)',
    '0 6px 20px rgba(139,95,191,0.16)',
    '0 8px 28px rgba(139,95,191,0.18)',
    '0 10px 36px rgba(139,95,191,0.20)',
    '0 12px 40px rgba(139,95,191,0.22)',
    '0 14px 44px rgba(139,95,191,0.23)',
    '0 16px 48px rgba(139,95,191,0.24)',
    '0 18px 52px rgba(139,95,191,0.25)',
    '0 20px 56px rgba(139,95,191,0.26)',
    '0 22px 60px rgba(139,95,191,0.27)',
    '0 24px 64px rgba(139,95,191,0.28)',
    '0 26px 68px rgba(139,95,191,0.29)',
    '0 28px 72px rgba(139,95,191,0.30)',
    '0 30px 76px rgba(139,95,191,0.31)',
    '0 32px 80px rgba(139,95,191,0.32)',
    '0 34px 84px rgba(139,95,191,0.33)',
    '0 36px 88px rgba(139,95,191,0.34)',
    '0 38px 92px rgba(139,95,191,0.35)',
    '0 40px 96px rgba(139,95,191,0.36)',
    '0 42px 100px rgba(139,95,191,0.37)',
    '0 44px 104px rgba(139,95,191,0.38)',
    '0 46px 108px rgba(139,95,191,0.39)',
    '0 48px 112px rgba(139,95,191,0.40)',
  ],

  components: {
    // ── CssBaseline ──────────────────
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          fontFamily: '"Poppins", "Inter", "Roboto", sans-serif',
          backgroundImage: 'none',
        },
      },
    },

    // ── AppBar ───────────────────────
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: 'rgba(139,95,191,0.92)',
          backdropFilter: 'blur(20px) saturate(180%)',
          WebkitBackdropFilter: 'blur(20px) saturate(180%)',
          borderBottom: '1px solid rgba(255,255,255,0.15)',
          boxShadow: '0 4px 30px rgba(139,95,191,0.3)',
        },
      },
    },

    // ── Button ───────────────────────
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 50,
          textTransform: 'none',
          fontWeight: 600,
          fontFamily: '"Poppins", sans-serif',
          padding: '8px 24px',
          transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:active': { transform: 'scale(0.97)' },
        },
        contained: {
          background: 'linear-gradient(135deg, #8B5FBF 0%, #FF80AB 100%)',
          boxShadow: '0 4px 15px rgba(139,95,191,0.35)',
          '&:hover': {
            background: 'linear-gradient(135deg, #7A4FAF 0%, #F06090 100%)',
            boxShadow: '0 8px 28px rgba(139,95,191,0.50)',
            transform: 'translateY(-2px)',
          },
        },
        containedSecondary: {
          background: 'linear-gradient(135deg, #FF80AB 0%, #FF4D8D 100%)',
          boxShadow: '0 4px 15px rgba(255,128,171,0.40)',
          '&:hover': {
            background: 'linear-gradient(135deg, #F06090 0%, #E0357D 100%)',
            boxShadow: '0 8px 28px rgba(255,128,171,0.55)',
            transform: 'translateY(-2px)',
          },
        },
        outlined: {
          borderWidth: '2px',
          borderColor: '#8B5FBF',
          color: '#8B5FBF',
          '&:hover': {
            borderWidth: '2px',
            background: 'rgba(139,95,191,0.06)',
            boxShadow: '0 4px 16px rgba(139,95,191,0.2)',
          },
        },
        text: {
          '&:hover': {
            background: 'rgba(139,95,191,0.07)',
          },
        },
      },
    },

    // ── Card ─────────────────────────
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 20,
          boxShadow: '0 4px 24px rgba(139,95,191,0.12)',
          border: '1px solid rgba(139,95,191,0.08)',
          background: '#FFFFFF',
          transition: 'transform 0.35s cubic-bezier(0.4,0,0.2,1), box-shadow 0.35s cubic-bezier(0.4,0,0.2,1)',
          '&:hover': {
            transform: 'translateY(-6px)',
            boxShadow: '0 24px 48px rgba(139,95,191,0.22)',
          },
        },
      },
    },

    // ── Paper ────────────────────────
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          backgroundImage: 'none',
        },
        elevation1: { boxShadow: '0 2px 12px rgba(139,95,191,0.10)' },
        elevation2: { boxShadow: '0 4px 20px rgba(139,95,191,0.14)' },
        elevation3: { boxShadow: '0 8px 32px rgba(139,95,191,0.18)' },
      },
    },

    // ── TextField ────────────────────
    MuiTextField: {
      defaultProps: { variant: 'outlined' },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          fontFamily: '"Poppins", sans-serif',
          transition: 'box-shadow 0.25s ease',
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: '#8B5FBF',
          },
          '&.Mui-focused': {
            boxShadow: '0 0 0 3px rgba(139,95,191,0.18)',
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: '#8B5FBF',
            borderWidth: '2px',
          },
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: { fontFamily: '"Poppins", sans-serif' },
      },
    },

    // ── Chip ─────────────────────────
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 20,
          fontFamily: '"Poppins", sans-serif',
          fontWeight: 500,
          transition: 'all 0.2s ease',
          '&:hover': { transform: 'scale(1.05)' },
        },
        colorPrimary: {
          background: 'linear-gradient(135deg, #8B5FBF, #B39DDB)',
          color: '#fff',
        },
        colorSecondary: {
          background: 'linear-gradient(135deg, #FF80AB, #FFB2DD)',
          color: '#fff',
        },
      },
    },

    // ── Avatar ───────────────────────
    MuiAvatar: {
      styleOverrides: {
        root: {
          boxShadow: '0 0 0 3px rgba(255,128,171,0.45)',
          transition: 'box-shadow 0.25s ease, transform 0.25s ease',
          '&:hover': {
            boxShadow: '0 0 0 4px rgba(139,95,191,0.6)',
            transform: 'scale(1.08)',
          },
        },
      },
    },

    // ── Fab ──────────────────────────
    MuiFab: {
      styleOverrides: {
        root: {
          background: 'linear-gradient(135deg, #8B5FBF, #FF80AB)',
          color: '#fff',
          boxShadow: '0 6px 20px rgba(139,95,191,0.4)',
          transition: 'all 0.3s ease',
          '&:hover': {
            transform: 'scale(1.1) rotate(8deg)',
            boxShadow: '0 10px 30px rgba(139,95,191,0.55)',
          },
        },
      },
    },

    // ── Dialog ───────────────────────
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 24,
          boxShadow: '0 32px 80px rgba(139,95,191,0.30)',
        },
      },
    },

    // ── Divider ──────────────────────
    MuiDivider: {
      styleOverrides: {
        root: {
          borderColor: 'rgba(139,95,191,0.15)',
        },
      },
    },

    // ── Tabs ─────────────────────────
    MuiTabs: {
      styleOverrides: {
        indicator: {
          height: 3,
          borderRadius: '3px 3px 0 0',
          background: 'linear-gradient(90deg, #8B5FBF, #FF80AB)',
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          fontFamily: '"Poppins", sans-serif',
          fontWeight: 500,
          textTransform: 'none',
          '&.Mui-selected': { fontWeight: 700 },
        },
      },
    },

    // ── Tooltip ──────────────────────
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          background: 'rgba(46,27,78,0.92)',
          backdropFilter: 'blur(8px)',
          borderRadius: 8,
          fontFamily: '"Poppins", sans-serif',
          fontSize: '0.75rem',
        },
        arrow: { color: 'rgba(46,27,78,0.92)' },
      },
    },

    // ── Menu ─────────────────────────
    MuiMenu: {
      styleOverrides: {
        paper: {
          borderRadius: 16,
          boxShadow: '0 8px 32px rgba(139,95,191,0.22)',
          border: '1px solid rgba(139,95,191,0.1)',
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          fontFamily: '"Poppins", sans-serif',
          borderRadius: 8,
          margin: '2px 8px',
          padding: '8px 12px',
          transition: 'background 0.2s ease',
          '&:hover': {
            background: 'rgba(139,95,191,0.08)',
          },
          '&.Mui-selected': {
            background: 'rgba(139,95,191,0.12)',
          },
        },
      },
    },

    // ── Alert ────────────────────────
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          fontFamily: '"Poppins", sans-serif',
        },
        standardError:   { border: '1px solid rgba(229,57,53,0.25)' },
        standardSuccess: { border: '1px solid rgba(67,160,71,0.25)' },
        standardWarning: { border: '1px solid rgba(251,140,0,0.25)' },
        standardInfo:    { border: '1px solid rgba(3,155,229,0.25)' },
      },
    },

    // ── LinearProgress ───────────────
    MuiLinearProgress: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          height: 6,
          background: 'rgba(139,95,191,0.12)',
        },
        bar: {
          borderRadius: 8,
          background: 'linear-gradient(90deg, #8B5FBF, #FF80AB)',
        },
      },
    },

    // ── CircularProgress ─────────────
    MuiCircularProgress: {
      styleOverrides: {
        circle: {
          strokeLinecap: 'round',
        },
      },
    },

    // ── Drawer ───────────────────────
    MuiDrawer: {
      styleOverrides: {
        paper: {
          background: 'rgba(255,255,255,0.95)',
          backdropFilter: 'blur(20px)',
          borderRight: '1px solid rgba(139,95,191,0.15)',
        },
      },
    },

    // ── ListItem ─────────────────────
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          margin: '2px 8px',
          transition: 'all 0.2s ease',
          '&:hover': {
            background: 'rgba(139,95,191,0.08)',
            transform: 'translateX(4px)',
          },
          '&.Mui-selected': {
            background: 'rgba(139,95,191,0.14)',
            '&:hover': { background: 'rgba(139,95,191,0.20)' },
          },
        },
      },
    },

    // ── Switch ───────────────────────
    MuiSwitch: {
      styleOverrides: {
        switchBase: {
          '&.Mui-checked': {
            color: '#8B5FBF',
            '+ .MuiSwitch-track': {
              background: 'linear-gradient(90deg, #8B5FBF, #FF80AB)',
              opacity: 1,
            },
          },
        },
        thumb: { boxShadow: '0 2px 6px rgba(139,95,191,0.35)' },
        track: { borderRadius: 20 },
      },
    },

    // ── Skeleton ─────────────────────
    MuiSkeleton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          background: 'linear-gradient(90deg, #f0eaf8 25%, #e8dff5 50%, #f0eaf8 75%)',
          backgroundSize: '200% 100%',
          animation: 'shimmer 1.5s infinite',
        },
      },
    },
  },
});

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" />;
};

// Admin Route Component
const AdminRoute = ({ children }) => {
  const { user } = useAuth();
  return user && user.role === 'admin' ? children : <Navigate to="/" />;
};

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          <div className="App" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Navbar />
            <main style={{ flex: 1 }}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password/:token" element={<ResetPassword />} />
                <Route path="/forum" element={<ProtectedRoute><Forum /></ProtectedRoute>} />
                <Route path="/blog" element={<Blog />} />
                <Route path="/groups" element={<ProtectedRoute><Groups /></ProtectedRoute>} />
                <Route path="/tracker" element={<ProtectedRoute><Tracker /></ProtectedRoute>} />
                <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
              </Routes>
            </main>
            <Footer />
            <Chatbot />
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;