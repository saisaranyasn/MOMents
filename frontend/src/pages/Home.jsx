import React from 'react';
import { 
  Box, 
  Typography, 
  Button, 
  Container, 
  Grid, 
  Card, 
  CardContent,
  useTheme,
  useMediaQuery,
  alpha
} from '@mui/material';
import { 
  Forum, 
  TrackChanges, 
  Group, 
  Book, 
  Person
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Home = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const features = [
    {
      title: 'Her Post',
      description: 'Connect with other mothers, share experiences, and get advice in our supportive community forum.',
      icon: <Forum sx={{ fontSize: 48 }} />,
      path: '/forum',
      color: '#9C27B0',
      gradient: 'linear-gradient(135deg, #9C27B0 0%, #E1BEE7 100%)'
    },
    {
      title: 'Baby Care Tracker',
      description: 'Track feeding, sleeping, milestones, and more with our comprehensive baby care tracker.',
      icon: <TrackChanges sx={{ fontSize: 48 }} />,
      path: '/tracker',
      color: '#FF80AB',
      gradient: 'linear-gradient(135deg, #FF80AB 0%, #F8BBD0 100%)'
    },
    {
      title: 'Her Groups',
      description: 'Find and connect with local mother support groups in your area.',
      icon: <Group sx={{ fontSize: 48 }} />,
      path: '/groups',
      color: '#4CAF50',
      gradient: 'linear-gradient(135deg, #4CAF50 0%, #C8E6C9 100%)'
    },
    {
      title: 'Her Blog',
      description: 'Read articles from parenting experts and experienced mothers.',
      icon: <Book sx={{ fontSize: 48 }} />,
      path: '/blog',
      color: '#2196F3',
      gradient: 'linear-gradient(135deg, #2196F3 0%, #B3E5FC 100%)'
    },
    {
      title: 'Your Profile',
      description: 'Build your profile and connect with mothers who share similar interests.',
      icon: <Person sx={{ fontSize: 48 }} />,
      path: '/profile',
      color: '#FF9800',
      gradient: 'linear-gradient(135deg, #FF9800 0%, #FFE0B2 100%)'
    }
  ];

  // Add CSS for animations
  React.useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes float {
        0%, 100% { transform: translateY(0px) rotate(0deg); }
        50% { transform: translateY(-20px) rotate(5deg); }
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  const handleNavigation = (path) => {
    navigate(path);
  };

  return (
    <Box sx={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f5f7fa 0%, #e3f2fd 100%)',
      fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif'
    }}>
      {/* Hero Section */}
      <Box 
        sx={{ 
          background: 'linear-gradient(135deg, #8B5FBF 0%, #FF80AB 100%)',
          color: 'white',
          py: { xs: 8, md: 12 },
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        {/* Background decorative elements */}
        <Box
          sx={{
            position: 'absolute',
            top: -100,
            right: -100,
            width: 300,
            height: 300,
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.1)',
            animation: 'float 6s ease-in-out infinite'
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            bottom: -50,
            left: -50,
            width: 200,
            height: 200,
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.1)',
            animation: 'float 8s ease-in-out infinite'
          }}
        />

        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
          <Typography 
            variant={isMobile ? "h3" : "h2"} 
            component="h1" 
            gutterBottom 
            fontWeight="bold"
            sx={{ 
              textShadow: '0 2px 4px rgba(0,0,0,0.1)',
              mb: 3,
              background: 'linear-gradient(45deg, #FFFFFF, #E0F7FA)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              color: 'transparent',
            }}
          >
            Welcome to MOMents
          </Typography>
          <Typography 
            variant={isMobile ? "h6" : "h5"} 
            sx={{ 
              mb: 4, 
              opacity: 0.9,
              maxWidth: '600px',
              mx: 'auto',
              lineHeight: 1.6,
              fontWeight: 300
            }}
          >
            A peaceful, supportive community for mothers to connect, share experiences, and grow together through every stage of motherhood.
          </Typography>
          {!user && (
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Button 
                variant="contained" 
                color="secondary" 
                size="large"
                onClick={() => handleNavigation('/register')}
                sx={{ 
                  px: 4, 
                  py: 1.5,
                  fontSize: '1.1rem',
                  fontWeight: 'bold',
                  borderRadius: '50px',
                  boxShadow: '0 8px 16px rgba(0,0,0,0.2)',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: '0 12px 20px rgba(0,0,0,0.3)',
                  },
                  transition: 'all 0.3s ease'
                }}
              >
                Join Our Community
              </Button>
              <Button 
                variant="outlined" 
                color="inherit"
                size="large"
                onClick={() => handleNavigation('/login')}
                sx={{ 
                  px: 4, 
                  py: 1.5,
                  fontSize: '1.1rem',
                  fontWeight: 'bold',
                  borderRadius: '50px',
                  borderWidth: 2,
                  '&:hover': { 
                    borderWidth: 2,
                    backgroundColor: 'rgba(255,255,255,0.1)'
                  },
                  transition: 'all 0.3s ease'
                }}
              >
                Sign In
              </Button>
            </Box>
          )}
        </Container>
      </Box>

      {/* Features Section */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Box sx={{ textAlign: 'center', mb: 8 }}>
          <Typography 
            variant="h3" 
            component="h2" 
            gutterBottom 
            color="primary"
            fontWeight="bold"
            sx={{ mb: 2 }}
          >
            Everything You Need
          </Typography>
          <Typography 
            variant="h6" 
            color="text.secondary" 
            sx={{ 
              maxWidth: '600px', 
              mx: 'auto',
              fontWeight: 300,
              lineHeight: 1.6
            }}
          >
            Comprehensive tools and loving support for every stage of your motherhood journey
          </Typography>
        </Box>
        
        <Grid container spacing={4} justifyContent="center">
          {features.map((feature, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Card 
                sx={{ 
                  height: '100%', 
                  transition: 'all 0.4s ease', 
                  border: 'none',
                  background: 'white',
                  borderRadius: '20px',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                  cursor: 'pointer',
                  overflow: 'hidden',
                  position: 'relative',
                  '&:hover': { 
                    transform: 'translateY(-10px)',
                    boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
                  },
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '4px',
                    background: feature.gradient,
                  }
                }}
                onClick={() => handleNavigation(feature.path)}
              >
                <CardContent sx={{ 
                  textAlign: 'center', 
                  p: 4,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  height: '100%'
                }}>
                  <Box 
                    sx={{ 
                      width: 80,
                      height: 80,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: '50%',
                      background: feature.gradient,
                      color: 'white',
                      mb: 3,
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        transform: 'scale(1.1) rotate(5deg)',
                      }
                    }}
                  >
                    {feature.icon}
                  </Box>
                  
                  <Typography 
                    variant="h5" 
                    gutterBottom 
                    color="primary" 
                    fontWeight="600" 
                    sx={{ mb: 2 }}
                  >
                    {feature.title}
                  </Typography>
                  
                  <Typography 
                    variant="body1" 
                    color="text.secondary" 
                    sx={{ 
                      lineHeight: 1.6,
                      flexGrow: 1,
                      mb: 3
                    }}
                  >
                    {feature.description}
                  </Typography>
                  
                  <Box
                    sx={{
                      width: '40px',
                      height: '4px',
                      background: feature.gradient,
                      borderRadius: '2px',
                      mt: 'auto'
                    }}
                  />
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Final CTA Section */}
      {!user && (
        <Box sx={{ 
          py: 12, 
          background: 'linear-gradient(135deg, #8B5FBF 0%, #FF80AB 100%)',
          color: 'white',
          textAlign: 'center'
        }}>
          <Container maxWidth="md">
            <Typography variant="h3" gutterBottom fontWeight="bold">
              Ready to Join Our Community?
            </Typography>
            <Typography variant="h6" sx={{ mb: 4, opacity: 0.9, fontWeight: 300 }}>
              Join thousands of mothers who are already connecting, sharing, and supporting each other.
            </Typography>
            <Button 
              variant="contained" 
              color="secondary" 
              size="large"
              onClick={() => handleNavigation('/register')}
              sx={{ 
                px: 6, 
                py: 2,
                fontSize: '1.1rem',
                fontWeight: 'bold',
                borderRadius: '50px',
                boxShadow: '0 8px 20px rgba(0,0,0,0.3)',
                '&:hover': {
                  transform: 'translateY(-3px)',
                  boxShadow: '0 12px 25px rgba(0,0,0,0.4)',
                },
                transition: 'all 0.3s ease'
              }}
            >
              Get Started Today
            </Button>
          </Container>
        </Box>
      )}

      {/* Footer Section */}
      <Box sx={{ 
        py: 6, 
        bgcolor: 'primary.main', 
        color: 'white',
        textAlign: 'center'
      }}>
        <Container maxWidth="lg">
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 300 }}>
            HerCircle - Your Peaceful Parenting Community
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.7 }}>
            Supporting mothers through every step of the journey with love and care
          </Typography>
        </Container>
      </Box>
    </Box>
  );
};

export default Home;