import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Link,
  Alert,
  InputAdornment,
  CircularProgress,
} from '@mui/material';
import { Email, ArrowBack } from '@mui/icons-material';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import axios from 'axios';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', message: '' });
    setLoading(true);

    try {
      // We will create this endpoint in the backend
      const response = await axios.post('/api/auth/forgot-password', { email });
      setStatus({
        type: 'success',
        message: response.data.message || 'Password reset link sent to your email.',
      });
    } catch (error) {
      setStatus({
        type: 'error',
        message: error.response?.data?.message || 'Failed to process request. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #f5f0ff 0%, #fff0f6 50%, #f0f8ff 100%)',
        p: 3,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background decorative blobs */}
      <Box sx={{
        position: 'absolute', top: -80, right: -80,
        width: 320, height: 320, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(139,95,191,0.18) 0%, transparent 70%)',
        animation: 'float 7s ease-in-out infinite',
      }} />
      <Box sx={{
        position: 'absolute', bottom: -60, left: -60,
        width: 260, height: 260, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(255,128,171,0.15) 0%, transparent 70%)',
        animation: 'floatReverse 9s ease-in-out infinite',
      }} />

      <Card
        sx={{
          maxWidth: 420,
          width: '100%',
          borderRadius: 4,
          boxShadow: '0 24px 64px rgba(139,95,191,0.22), 0 4px 16px rgba(0,0,0,0.06)',
          border: '1px solid rgba(139,95,191,0.1)',
          background: 'rgba(255,255,255,0.88)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          overflow: 'visible',
          position: 'relative',
          animation: 'scaleIn 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)',
          '&:hover': { transform: 'none' },
        }}
      >
        <Box sx={{
          height: 5,
          background: 'linear-gradient(90deg, #8B5FBF, #FF80AB, #FF4D8D)',
          backgroundSize: '200% 100%',
          animation: 'gradientShift 3.5s ease infinite',
          borderRadius: '16px 16px 0 0',
        }} />

        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Button
            component={RouterLink}
            to="/login"
            startIcon={<ArrowBack />}
            sx={{
              color: 'text.secondary',
              mb: 2,
              '&:hover': { background: 'rgba(139,95,191,0.08)' },
            }}
          >
            Back to login
          </Button>

          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <Box
              sx={{
                width: 72,
                height: 72,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #8B5FBF 0%, #FF80AB 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: 2,
                fontSize: '1.8rem',
                boxShadow: '0 8px 24px rgba(139,95,191,0.4)',
                animation: 'heartbeat 3s ease infinite',
              }}
            >
              🔐
            </Box>
            <Typography
              variant="h4"
              component="h1"
              sx={{
                fontWeight: 800,
                background: 'linear-gradient(135deg, #8B5FBF, #FF80AB)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                letterSpacing: '-0.02em',
                mb: 0.5,
              }}
            >
              Reset Password
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Enter your email and we'll send you instructions to reset your password.
            </Typography>
          </Box>

          {status.message && (
            <Alert
              severity={status.type}
              sx={{
                mb: 2.5,
                borderRadius: 2,
                animation: 'fadeInDown 0.3s ease',
              }}
            >
              {status.message}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit} noValidate>
            <TextField
              fullWidth
              label="Email Address"
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              sx={{ mb: 3 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Email sx={{ color: 'rgba(139,95,191,0.6)', fontSize: 20 }} />
                  </InputAdornment>
                ),
              }}
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading || !email}
              sx={{
                py: 1.5,
                borderRadius: 3,
                fontSize: '1rem',
                fontWeight: 700,
                background: 'linear-gradient(135deg, #8B5FBF 0%, #FF80AB 100%)',
                boxShadow: '0 6px 20px rgba(139,95,191,0.40)',
                position: 'relative',
                overflow: 'hidden',
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(135deg, rgba(255,255,255,0.15) 0%, transparent 100%)',
                },
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: '0 10px 28px rgba(139,95,191,0.55)',
                },
                '&:disabled': {
                  background: 'rgba(139,95,191,0.4)',
                  color: 'white',
                },
              }}
            >
              {loading ? (
                <CircularProgress size={22} sx={{ color: 'white' }} />
              ) : (
                'Send Reset Link'
              )}
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ForgotPassword;
