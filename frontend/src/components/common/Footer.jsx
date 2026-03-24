import React from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  IconButton,
  Divider,
  Tooltip,
} from '@mui/material';
import {
  Facebook,
  Instagram,
  Twitter,
  LinkedIn,
  Favorite,
  ArrowForward,
} from '@mui/icons-material';
import { Link } from 'react-router-dom';

const socialLinks = [
  { icon: <Facebook />,  label: 'Facebook',  href: '#', color: '#1877F2' },
  { icon: <Instagram />, label: 'Instagram', href: '#', color: '#E4405F' },
  { icon: <Twitter />,   label: 'Twitter',   href: '#', color: '#1DA1F2' },
  { icon: <LinkedIn />,  label: 'LinkedIn',  href: '#', color: '#0A66C2' },
];

const footerLinks = [
  {
    heading: 'Features',
    links: [
      { label: 'Her Post',          to: '/forum' },
      { label: 'Parenting Blog',    to: '/blog' },
      { label: 'Support Groups',    to: '/groups' },
      { label: 'Baby Care Tracker', to: '/tracker' },
    ],
  },
  {
    heading: 'Support',
    links: [
      { label: 'Help Center',    to: '#' },
      { label: 'Contact Us',     to: '#' },
      { label: 'Privacy Policy', to: '#' },
      { label: 'Terms of Use',   to: '#' },
    ],
  },
  {
    heading: 'Contact',
    isText: true,
    items: [
      '💌  support@moments.com',
      '📞  +1 (555) 123-4567',
      '🌍  Available worldwide',
    ],
  },
];

const Footer = () => {
  return (
    <Box
      component="footer"
      sx={{
        position: 'relative',
        overflow: 'hidden',
        background: 'linear-gradient(135deg, #5E35B1 0%, #7B3F8C 50%, #8B5FBF 100%)',
        color: 'white',
        mt: 'auto',
      }}
    >
      {/* Decorative blobs */}
      <Box sx={{
        position: 'absolute', top: -60, right: -60,
        width: 240, height: 240, borderRadius: '50%',
        background: 'rgba(255,128,171,0.12)',
        animation: 'float 8s ease-in-out infinite',
        pointerEvents: 'none',
      }} />
      <Box sx={{
        position: 'absolute', bottom: -40, left: -40,
        width: 180, height: 180, borderRadius: '50%',
        background: 'rgba(255,255,255,0.06)',
        animation: 'floatReverse 10s ease-in-out infinite',
        pointerEvents: 'none',
      }} />
      <Box sx={{
        position: 'absolute', top: '40%', left: '50%',
        width: 120, height: 120, borderRadius: '50%',
        background: 'rgba(255,128,171,0.07)',
        animation: 'float 12s ease-in-out infinite',
        pointerEvents: 'none',
      }} />

      {/* Wave top border */}
      <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4,
        background: 'linear-gradient(90deg, #FF80AB, #8B5FBF, #FF4D8D, #8B5FBF, #FF80AB)',
        backgroundSize: '300% 100%',
        animation: 'gradientShift 4s ease infinite',
      }} />

      <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1, pt: 7, pb: 4 }}>
        <Grid container spacing={5}>

          {/* Brand Column */}
          <Grid item xs={12} md={3}>
            <Box sx={{ mb: 2 }}>
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 800,
                  letterSpacing: '-0.02em',
                  background: 'linear-gradient(135deg, #FFFFFF 0%, #FFB2DD 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  mb: 1.5,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.5,
                }}
              >
                💜 MOMents
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  opacity: 0.8,
                  lineHeight: 1.75,
                  maxWidth: 220,
                  fontSize: '0.875rem',
                }}
              >
                A peaceful, supportive community for mothers to connect, share, and grow together through every stage of motherhood.
              </Typography>
            </Box>

            {/* Social icons */}
            <Box sx={{ display: 'flex', gap: 0.5, mt: 2.5 }}>
              {socialLinks.map(({ icon, label, href, color }) => (
                <Tooltip key={label} title={label} arrow>
                  <IconButton
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    size="small"
                    sx={{
                      color: 'rgba(255,255,255,0.75)',
                      background: 'rgba(255,255,255,0.1)',
                      backdropFilter: 'blur(8px)',
                      border: '1px solid rgba(255,255,255,0.12)',
                      width: 36,
                      height: 36,
                      transition: 'all 0.25s ease',
                      '&:hover': {
                        color: 'white',
                        background: color,
                        transform: 'translateY(-4px) scale(1.12)',
                        boxShadow: `0 8px 20px ${color}55`,
                        borderColor: 'transparent',
                      },
                    }}
                  >
                    {icon}
                  </IconButton>
                </Tooltip>
              ))}
            </Box>
          </Grid>

          {/* Link Columns */}
          {footerLinks.map((col) => (
            <Grid item xs={6} sm={4} md={3} key={col.heading}>
              <Typography
                variant="overline"
                sx={{
                  letterSpacing: '0.12em',
                  fontWeight: 700,
                  fontSize: '0.7rem',
                  color: 'rgba(255,255,255,0.55)',
                  display: 'block',
                  mb: 1.5,
                }}
              >
                {col.heading}
              </Typography>

              {col.isText ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {col.items.map((item) => (
                    <Typography
                      key={item}
                      variant="body2"
                      sx={{ opacity: 0.8, fontSize: '0.875rem', lineHeight: 1.6 }}
                    >
                      {item}
                    </Typography>
                  ))}
                </Box>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
                  {col.links.map(({ label, to }) => (
                    <Box
                      key={label}
                      component={Link}
                      to={to}
                      sx={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 0.5,
                        color: 'rgba(255,255,255,0.75)',
                        textDecoration: 'none',
                        fontSize: '0.875rem',
                        py: 0.5,
                        transition: 'all 0.22s ease',
                        '& .arrow-icon': {
                          fontSize: 14,
                          opacity: 0,
                          transform: 'translateX(-6px)',
                          transition: 'all 0.22s ease',
                        },
                        '&:hover': {
                          color: '#FFB2DD',
                          transform: 'translateX(4px)',
                          '& .arrow-icon': {
                            opacity: 1,
                            transform: 'translateX(0)',
                          },
                        },
                      }}
                    >
                      <ArrowForward className="arrow-icon" />
                      {label}
                    </Box>
                  ))}
                </Box>
              )}
            </Grid>
          ))}
        </Grid>

        {/* Bottom Bar */}
        <Divider sx={{ mt: 5, mb: 3, borderColor: 'rgba(255,255,255,0.15)' }} />

        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1,
          }}
        >
          <Typography variant="caption" sx={{ opacity: 0.6, letterSpacing: '0.04em' }}>
            © {new Date().getFullYear()} MOMents. All rights reserved.
          </Typography>

          <Typography
            variant="caption"
            sx={{
              opacity: 0.6,
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
              letterSpacing: '0.04em',
            }}
          >
            Made with{' '}
            <Favorite sx={{ fontSize: 12, color: '#FF80AB', animation: 'heartbeat 1.8s ease infinite' }} />{' '}
            for every mama
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default Footer;