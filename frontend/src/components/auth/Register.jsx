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
  IconButton,
  CircularProgress,
  Stepper,
  Step,
  StepLabel,
  LinearProgress,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Email,
  Lock,
  Person,
  CheckCircle,
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, Link as RouterLink } from 'react-router-dom';

/* Password strength helper */
const getStrength = (pwd) => {
  let score = 0;
  if (pwd.length >= 8) score += 25;
  if (/[A-Z]/.test(pwd)) score += 25;
  if (/[0-9]/.test(pwd)) score += 25;
  if (/[^A-Za-z0-9]/.test(pwd)) score += 25;
  return score;
};
const strengthLabel = (s) =>
  s === 0 ? '' : s <= 25 ? 'Weak' : s <= 50 ? 'Fair' : s <= 75 ? 'Good' : 'Strong';
const strengthColor = (s) =>
  s <= 25 ? '#E53935' : s <= 50 ? '#FB8C00' : s <= 75 ? '#43A047' : '#00897B';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const pwdStrength = getStrength(formData.password);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (formData.password !== formData.confirmPassword)
      return setError('Passwords do not match');
    setLoading(true);
    try {
      const result = await register(formData.name, formData.email, formData.password);
      if (result.success) navigate('/');
      else setError(result.message);
    } catch {
      setError('Failed to create an account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const perks = ['Join a loving community', 'Track your baby\'s milestones', 'Share & read real stories'];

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
      {/* Blobs */}
      {[
        { top: -100, right: -80, size: 340, color: 'rgba(139,95,191,0.15)', duration: '8s' },
        { bottom: -60, left: -60, size: 280, color: 'rgba(255,128,171,0.12)', duration: '10s' },
        { top: '55%', right: '8%', size: 160, color: 'rgba(255,77,141,0.1)', duration: '12s' },
      ].map((b, i) => (
        <Box key={i} sx={{
          position: 'absolute',
          top: b.top, right: b.right, bottom: b.bottom, left: b.left,
          width: b.size, height: b.size, borderRadius: '50%',
          background: `radial-gradient(circle, ${b.color} 0%, transparent 70%)`,
          animation: `${i % 2 === 0 ? 'float' : 'floatReverse'} ${b.duration} ease-in-out infinite`,
          pointerEvents: 'none',
        }} />
      ))}

      <Card
        sx={{
          maxWidth: 460,
          width: '100%',
          borderRadius: 4,
          boxShadow: '0 28px 72px rgba(139,95,191,0.22), 0 4px 20px rgba(0,0,0,0.06)',
          border: '1px solid rgba(139,95,191,0.1)',
          background: 'rgba(255,255,255,0.88)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          overflow: 'visible',
          animation: 'scaleIn 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)',
          '&:hover': { transform: 'none' },
        }}
      >
        {/* Animated gradient bar */}
        <Box sx={{
          height: 5,
          background: 'linear-gradient(90deg, #8B5FBF, #FF80AB, #FF4D8D, #8B5FBF)',
          backgroundSize: '300% 100%',
          animation: 'gradientShift 3.5s ease infinite',
          borderRadius: '16px 16px 0 0',
        }} />

        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          {/* Header */}
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <Box sx={{
              width: 72, height: 72, borderRadius: '50%',
              background: 'linear-gradient(135deg, #FF80AB 0%, #8B5FBF 100%)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              mx: 'auto', mb: 1.5, fontSize: '1.8rem',
              boxShadow: '0 8px 24px rgba(255,128,171,0.4)',
              animation: 'heartbeat 3s ease infinite',
            }}>
              💜
            </Box>
            <Typography variant="h4" component="h1" sx={{
              fontWeight: 800,
              background: 'linear-gradient(135deg, #8B5FBF, #FF80AB)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
              letterSpacing: '-0.02em', mb: 0.5,
            }}>
              Join MOMents
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Your motherhood community awaits 💜
            </Typography>
          </Box>



          <Box component="form" onSubmit={handleSubmit} noValidate>
            <TextField
              fullWidth label="Full Name" name="name"
              value={formData.name} onChange={handleChange}
              required sx={{ mb: 2 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Person sx={{ color: 'rgba(139,95,191,0.6)', fontSize: 20 }} />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              fullWidth label="Email Address" name="email" type="email"
              value={formData.email} onChange={handleChange}
              required sx={{ mb: 2 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Email sx={{ color: 'rgba(139,95,191,0.6)', fontSize: 20 }} />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              fullWidth label="Password" name="password"
              type={showPwd ? 'text' : 'password'}
              value={formData.password} onChange={handleChange}
              required sx={{ mb: 1 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock sx={{ color: 'rgba(139,95,191,0.6)', fontSize: 20 }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPwd(!showPwd)} edge="end" size="small"
                      sx={{ color: 'rgba(139,95,191,0.6)' }}>
                      {showPwd ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            {/* Password strength bar */}
            {formData.password && (
              <Box sx={{ mb: 2 }}>
                <LinearProgress
                  variant="determinate"
                  value={pwdStrength}
                  sx={{
                    height: 5, borderRadius: 3,
                    background: 'rgba(139,95,191,0.1)',
                    '& .MuiLinearProgress-bar': {
                      background: strengthColor(pwdStrength),
                      borderRadius: 3,
                      transition: 'transform 0.5s ease, background 0.5s ease',
                    },
                  }}
                />
                <Typography variant="caption" sx={{ color: strengthColor(pwdStrength), fontWeight: 600, mt: 0.5, display: 'block' }}>
                  {strengthLabel(pwdStrength)}
                </Typography>
              </Box>
            )}

            <TextField
              fullWidth label="Confirm Password" name="confirmPassword"
              type={showConfirm ? 'text' : 'password'}
              value={formData.confirmPassword} onChange={handleChange}
              required sx={{ mb: 3 }}
              error={formData.confirmPassword.length > 0 && formData.password !== formData.confirmPassword}
              helperText={
                formData.confirmPassword.length > 0 && formData.password !== formData.confirmPassword
                  ? 'Passwords do not match'
                  : formData.confirmPassword && formData.password === formData.confirmPassword
                    ? '✓ Passwords match'
                    : ''
              }
              FormHelperTextProps={{
                sx: {
                  color: formData.password === formData.confirmPassword && formData.confirmPassword
                    ? '#43A047' : undefined,
                  fontWeight: 600,
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock sx={{ color: 'rgba(139,95,191,0.6)', fontSize: 20 }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowConfirm(!showConfirm)} edge="end" size="small"
                      sx={{ color: 'rgba(139,95,191,0.6)' }}>
                      {showConfirm ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <Button
              type="submit" fullWidth variant="contained" size="large"
              disabled={loading}
              sx={{
                py: 1.5, borderRadius: 3, fontSize: '1rem', fontWeight: 700,
                background: 'linear-gradient(135deg, #FF80AB 0%, #8B5FBF 100%)',
                boxShadow: '0 6px 20px rgba(255,128,171,0.40)',
                position: 'relative', overflow: 'hidden',
                '&::before': {
                  content: '""', position: 'absolute', inset: 0,
                  background: 'linear-gradient(135deg, rgba(255,255,255,0.15) 0%, transparent 100%)',
                },
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: '0 10px 28px rgba(255,128,171,0.55)',
                },
                '&:disabled': { background: 'rgba(139,95,191,0.4)', color: 'white' },
              }}
            >
              {loading ? <CircularProgress size={22} sx={{ color: 'white' }} /> : 'Create My Account'}
            </Button>
          </Box>

          <Box sx={{ textAlign: 'center', mt: 2.5 }}>
            <Typography variant="body2" color="text.secondary">
              Already a member?{' '}
              <Link component={RouterLink} to="/login" sx={{
                fontWeight: 700,
                background: 'linear-gradient(135deg, #8B5FBF, #FF80AB)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
                textDecoration: 'none', '&:hover': { opacity: 0.8 },
              }}>
                Sign In
              </Link>
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Register;