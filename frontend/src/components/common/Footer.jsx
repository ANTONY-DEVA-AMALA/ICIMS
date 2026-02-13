import React from 'react';
import { Link } from 'react-router-dom';
import {
  Box,
  Container,
  Grid,
  Typography,
  IconButton,
  TextField,
  Button,
  Divider,
  Stack,
  Avatar,
} from '@mui/material';
import {
  Facebook as FacebookIcon,
  Twitter as TwitterIcon,
  LinkedIn as LinkedInIcon,
  Instagram as InstagramIcon,
  YouTube as YouTubeIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  LocationOn as LocationIcon,
  Send as SendIcon,
} from '@mui/icons-material';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const quickLinks = [
    { label: 'Home', path: '/' },
    { label: 'About Us', path: '/about' },
    { label: 'Contact', path: '/contact' },
    { label: 'Privacy Policy', path: '/privacy' },
    { label: 'Terms of Service', path: '/terms' },
  ];

  const studentLinks = [
    { label: 'Browse Jobs', path: '/student/opportunities' },
    { label: 'My Applications', path: '/student/applications' },
    { label: 'Profile Settings', path: '/student/profile' },
    { label: 'Placement Guide', path: '/guide' },
  ];

  const companyLinks = [
    { label: 'Post a Job', path: '/company/post-opportunity' },
    { label: 'Manage Jobs', path: '/company/manage-opportunities' },
    { label: 'Review Applications', path: '/company/dashboard' },
    { label: 'Company Profile', path: '/company/profile' },
  ];

  const adminLinks = [
    { label: 'Dashboard', path: '/admin/dashboard' },
    { label: 'Manage Users', path: '/admin/users' },
    { label: 'Verify Companies', path: '/admin/verify-companies' },
    { label: 'Reports', path: '/admin/reports' },
  ];

  const socialLinks = [
    { icon: <FacebookIcon />, url: 'https://facebook.com', label: 'Facebook' },
    { icon: <TwitterIcon />, url: 'https://twitter.com', label: 'Twitter' },
    { icon: <LinkedInIcon />, url: 'https://linkedin.com', label: 'LinkedIn' },
    { icon: <InstagramIcon />, url: 'https://instagram.com', label: 'Instagram' },
    { icon: <YouTubeIcon />, url: 'https://youtube.com', label: 'YouTube' },
  ];

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    // Handle newsletter subscription
    console.log('Newsletter subscription');
  };

  return (
    <Box
      component="footer"
      sx={{
        bgcolor: 'primary.dark',
        color: 'white',
        mt: 'auto',
        py: 6,
      }}
    >
      <Container maxWidth="lg">
        {/* Main Footer Content */}
        <Grid container spacing={4}>
          {/* Brand Section */}
          <Grid item xs={12} md={4}>
            <Box sx={{ mb: 2 }}>
              <Typography
                variant="h5"
                component={Link}
                to="/"
                sx={{
                  textDecoration: 'none',
                  color: 'white',
                  fontWeight: 'bold',
                  '&:hover': { opacity: 0.9 },
                }}
              >
                ICIMS
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ mb: 2, opacity: 0.9 }}>
              Integrated College-Industry Management System - Bridging the gap between 
              educational institutions and industries for seamless placements and collaborations.
            </Typography>
            
            {/* Contact Info */}
            <Stack spacing={1} sx={{ mt: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <LocationIcon sx={{ fontSize: 18, mr: 1, opacity: 0.8 }} />
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  123 Tech Park, Whitefield, Bangalore - 560066
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <EmailIcon sx={{ fontSize: 18, mr: 1, opacity: 0.8 }} />
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  support@icims.com
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <PhoneIcon sx={{ fontSize: 18, mr: 1, opacity: 0.8 }} />
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  +91 98765 43210
                </Typography>
              </Box>
            </Stack>
          </Grid>

          {/* Quick Links */}
          <Grid item xs={12} sm={6} md={2}>
            <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
              Quick Links
            </Typography>
            <Stack component="ul" spacing={1} sx={{ listStyle: 'none', p: 0, m: 0 }}>
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <Typography
                    component={Link}
                    to={link.path}
                    variant="body2"
                    sx={{
                      color: 'white',
                      opacity: 0.8,
                      textDecoration: 'none',
                      '&:hover': { opacity: 1, textDecoration: 'underline' },
                    }}
                  >
                    {link.label}
                  </Typography>
                </li>
              ))}
            </Stack>
          </Grid>

          {/* For Students */}
          <Grid item xs={12} sm={6} md={2}>
            <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
              For Students
            </Typography>
            <Stack component="ul" spacing={1} sx={{ listStyle: 'none', p: 0, m: 0 }}>
              {studentLinks.map((link) => (
                <li key={link.label}>
                  <Typography
                    component={Link}
                    to={link.path}
                    variant="body2"
                    sx={{
                      color: 'white',
                      opacity: 0.8,
                      textDecoration: 'none',
                      '&:hover': { opacity: 1, textDecoration: 'underline' },
                    }}
                  >
                    {link.label}
                  </Typography>
                </li>
              ))}
            </Stack>
          </Grid>

          {/* For Companies */}
          <Grid item xs={12} sm={6} md={2}>
            <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
              For Companies
            </Typography>
            <Stack component="ul" spacing={1} sx={{ listStyle: 'none', p: 0, m: 0 }}>
              {companyLinks.map((link) => (
                <li key={link.label}>
                  <Typography
                    component={Link}
                    to={link.path}
                    variant="body2"
                    sx={{
                      color: 'white',
                      opacity: 0.8,
                      textDecoration: 'none',
                      '&:hover': { opacity: 1, textDecoration: 'underline' },
                    }}
                  >
                    {link.label}
                  </Typography>
                </li>
              ))}
            </Stack>
          </Grid>

          {/* For Admins */}
          <Grid item xs={12} sm={6} md={2}>
            <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
              For Admins
            </Typography>
            <Stack component="ul" spacing={1} sx={{ listStyle: 'none', p: 0, m: 0 }}>
              {adminLinks.map((link) => (
                <li key={link.label}>
                  <Typography
                    component={Link}
                    to={link.path}
                    variant="body2"
                    sx={{
                      color: 'white',
                      opacity: 0.8,
                      textDecoration: 'none',
                      '&:hover': { opacity: 1, textDecoration: 'underline' },
                    }}
                  >
                    {link.label}
                  </Typography>
                </li>
              ))}
            </Stack>
          </Grid>
        </Grid>

        {/* Newsletter Section */}
        <Box sx={{ mt: 4, p: 3, bgcolor: 'rgba(255,255,255,0.1)', borderRadius: 2 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom>
                Subscribe to Our Newsletter
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                Get the latest job opportunities and placement updates directly in your inbox.
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <form onSubmit={handleNewsletterSubmit}>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Enter your email address"
                    sx={{
                      bgcolor: 'white',
                      borderRadius: 1,
                      '& .MuiOutlinedInput-root': {
                        '& fieldset': { borderColor: 'transparent' },
                      },
                    }}
                  />
                  <Button
                    type="submit"
                    variant="contained"
                    color="secondary"
                    endIcon={<SendIcon />}
                  >
                    Subscribe
                  </Button>
                </Box>
              </form>
            </Grid>
          </Grid>
        </Box>

        <Divider sx={{ my: 4, borderColor: 'rgba(255,255,255,0.2)' }} />

        {/* Bottom Bar */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Typography variant="body2" sx={{ opacity: 0.8 }}>
            © {currentYear} ICIMS. All rights reserved. | Developed by Antony Deva Amala P
          </Typography>

          {/* Social Links */}
          <Stack direction="row" spacing={1} sx={{ mt: { xs: 2, sm: 0 } }}>
            {socialLinks.map((social) => (
              <IconButton
                key={social.label}
                component="a"
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                sx={{
                  color: 'white',
                  opacity: 0.8,
                  '&:hover': { opacity: 1, bgcolor: 'rgba(255,255,255,0.1)' },
                }}
              >
                {social.icon}
              </IconButton>
            ))}
          </Stack>
        </Box>
      </Container>
    </Box>
  );
};

export default Footer;