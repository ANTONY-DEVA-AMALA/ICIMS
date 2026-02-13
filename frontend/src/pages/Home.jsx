import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Container,
  Typography,
  Box,
  Button,
  Grid,
  Card,
  CardContent,
  Avatar,
  Paper,
} from '@mui/material';
import {
  School as SchoolIcon,
  Business as BusinessIcon,
  Work as WorkIcon,
  TrendingUp as TrendingUpIcon,
  CheckCircle as CheckCircleIcon,
  ArrowForward as ArrowForwardIcon,
} from '@mui/icons-material';

const Home = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const handleGetStarted = () => {
    console.log('🎯 Get Started clicked - Auth status:', isAuthenticated);
    console.log('🎯 Get Started clicked - User:', user);
    
    if (isAuthenticated && user?.role) {
      // If logged in, go to their dashboard
      navigate(`/${user.role}/dashboard`);
    } else {
      // If not logged in, go to register page
      navigate('/register');
    }
  };

  const handleLogin = () => {
    console.log('🔐 Login button clicked');
    navigate('/login');
  };

  const stats = [
    { label: 'Students Placed', value: '5000+', icon: <SchoolIcon />, color: '#2563eb' },
    { label: 'Partner Companies', value: '200+', icon: <BusinessIcon />, color: '#10b981' },
    { label: 'Job Opportunities', value: '1000+', icon: <WorkIcon />, color: '#f59e0b' },
    { label: 'Placement Rate', value: '85%', icon: <TrendingUpIcon />, color: '#8b5cf6' },
  ];

  const features = [
    {
      title: 'For Students',
      description: 'Create your professional profile, discover opportunities, and track applications all in one place.',
      icon: <SchoolIcon sx={{ fontSize: 48 }} />,
      color: '#2563eb',
      link: '/register',
      linkText: 'Register as Student',
    },
    {
      title: 'For Companies',
      description: 'Post jobs, review applications, and find the best talent from top colleges across the country.',
      icon: <BusinessIcon sx={{ fontSize: 48 }} />,
      color: '#10b981',
      link: '/register',
      linkText: 'Register as Company',
    },
    {
      title: 'For Colleges',
      description: 'Manage placements, track student progress, and strengthen industry partnerships seamlessly.',
      icon: <WorkIcon sx={{ fontSize: 48 }} />,
      color: '#f59e0b',
      link: '/contact',
      linkText: 'Contact Us',
    },
  ];

  const testimonials = [
    {
      name: 'Rahul Sharma',
      role: 'Computer Science Student',
      content: 'ICIMS helped me land my dream job at Google. The platform is intuitive and the application process is seamless.',
      avatar: 'R',
      company: 'Google',
    },
    {
      name: 'Priya Patel',
      role: 'HR Manager, TechCorp',
      content: 'We\'ve hired 25+ interns through ICIMS. The quality of candidates and the verification process is excellent.',
      avatar: 'P',
      company: 'TechCorp',
    },
    {
      name: 'Dr. Suresh Kumar',
      role: 'Training & Placement Officer',
      content: 'This platform has transformed our placement process. Real-time tracking and analytics are game-changers.',
      avatar: 'S',
      company: 'Anna University',
    },
  ];

  const benefits = [
    'Streamlined application process with one-click apply',
    'Real-time application tracking and status updates',
    'Verified companies and quality job opportunities',
    'Comprehensive analytics for placement tracking',
    'Dedicated support for students and companies',
    'AI-powered job recommendations',
  ];

  return (
    <Box>
      {/* Hero Section */}
      <Box
        sx={{
          bgcolor: 'primary.main',
          color: 'white',
          py: { xs: 6, md: 10 },
          mb: 6,
          borderRadius: '0 0 40px 40px',
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography 
                variant="h2" 
                gutterBottom 
                fontWeight="bold"
                sx={{ 
                  fontSize: { xs: '2.5rem', md: '3.5rem' },
                }}
              >
                Bridge the Gap Between College & Industry
              </Typography>
              <Typography 
                variant="h5" 
                paragraph 
                sx={{ opacity: 0.9, mb: 4 }}
              >
                ICIMS connects students with top companies for jobs, internships, and collaborative projects.
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Button
                  variant="contained"
                  size="large"
                  onClick={handleGetStarted}
                  sx={{
                    bgcolor: 'white',
                    color: 'primary.main',
                    px: 4,
                    py: 1.5,
                    '&:hover': {
                      bgcolor: 'grey.100',
                    },
                  }}
                >
                  Get Started Now
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  onClick={handleLogin}
                  sx={{
                    color: 'white',
                    borderColor: 'white',
                    px: 4,
                    py: 1.5,
                    '&:hover': {
                      borderColor: 'white',
                      bgcolor: 'rgba(255,255,255,0.1)',
                    },
                  }}
                >
                  Sign In
                </Button>
              </Box>
            </Grid>
            <Grid item xs={12} md={6}>
              <Box
                component="img"
                src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80"
                alt="Students collaborating"
                sx={{
                  width: '100%',
                  height: 'auto',
                  borderRadius: 4,
                  boxShadow: 8,
                  display: { xs: 'none', md: 'block' },
                }}
              />
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Stats Section */}
      <Container maxWidth="lg" sx={{ mb: 8 }}>
        <Grid container spacing={3}>
          {stats.map((stat, index) => (
            <Grid item xs={6} md={3} key={index}>
              <Paper
                elevation={2}
                sx={{
                  p: 3,
                  textAlign: 'center',
                  transition: 'transform 0.2s',
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: 4,
                  },
                }}
              >
                <Avatar
                  sx={{
                    bgcolor: stat.color,
                    width: 64,
                    height: 64,
                    mx: 'auto',
                    mb: 2,
                  }}
                >
                  {stat.icon}
                </Avatar>
                <Typography variant="h3" fontWeight="bold" sx={{ color: stat.color }}>
                  {stat.value}
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  {stat.label}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Features Section */}
      <Container maxWidth="lg" sx={{ mb: 8 }}>
        <Box sx={{ textAlign: 'center', mb: 6 }}>
          <Typography variant="h3" gutterBottom fontWeight="bold" sx={{ color: 'primary.dark' }}>
            How It Works
          </Typography>
          <Typography variant="h6" color="text.secondary" sx={{ maxWidth: 700, mx: 'auto' }}>
            A comprehensive platform designed for all stakeholders in the placement ecosystem
          </Typography>
        </Box>

        <Grid container spacing={4}>
          {features.map((feature, index) => (
            <Grid item xs={12} md={4} key={index}>
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'transform 0.3s',
                  '&:hover': {
                    transform: 'translateY(-12px)',
                    boxShadow: 8,
                  },
                }}
              >
                <CardContent sx={{ flexGrow: 1, p: 4 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
                    <Avatar sx={{ bgcolor: feature.color, width: 90, height: 90 }}>
                      {feature.icon}
                    </Avatar>
                  </Box>
                  <Typography variant="h4" align="center" gutterBottom fontWeight="bold">
                    {feature.title}
                  </Typography>
                  <Typography variant="body1" color="text.secondary" align="center" sx={{ mb: 3 }}>
                    {feature.description}
                  </Typography>
                  <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                    <Button
                      component={Link}
                      to={feature.link}
                      variant="outlined"
                      endIcon={<ArrowForwardIcon />}
                      sx={{ 
                        borderColor: feature.color,
                        color: feature.color,
                        '&:hover': {
                          borderColor: feature.color,
                          bgcolor: `${feature.color}10`,
                        }
                      }}
                    >
                      {feature.linkText}
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Why Choose Us Section */}
      <Box sx={{ bgcolor: 'grey.50', py: 8, mb: 8 }}>
        <Container maxWidth="lg">
          <Grid container spacing={6} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography variant="h3" gutterBottom fontWeight="bold" sx={{ color: 'primary.dark' }}>
                Why Choose ICIMS?
              </Typography>
              <Typography variant="body1" color="text.secondary" paragraph sx={{ mb: 4, fontSize: '1.1rem' }}>
                We're revolutionizing the placement process with technology that benefits everyone.
              </Typography>
              <Box sx={{ mt: 3 }}>
                {benefits.map((item, index) => (
                  <Box key={index} sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <CheckCircleIcon sx={{ color: 'success.main', mr: 2, fontSize: 24 }} />
                    <Typography variant="body1">{item}</Typography>
                  </Box>
                ))}
              </Box>
              <Button
                variant="contained"
                size="large"
                onClick={handleGetStarted}
                sx={{ mt: 4, px: 4, py: 1.5 }}
              >
                Start Your Journey Today
              </Button>
            </Grid>
            <Grid item xs={12} md={6}>
              <Box
                component="img"
                src="https://images.unsplash.com/photo-1552581234-26160f608093?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80"
                alt="Team collaboration"
                sx={{
                  width: '100%',
                  height: 'auto',
                  borderRadius: 4,
                  boxShadow: 8,
                }}
              />
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Testimonials Section */}
      <Container maxWidth="lg" sx={{ mb: 8 }}>
        <Box sx={{ textAlign: 'center', mb: 6 }}>
          <Typography variant="h3" gutterBottom fontWeight="bold" sx={{ color: 'primary.dark' }}>
            What Our Users Say
          </Typography>
          <Typography variant="h6" color="text.secondary" sx={{ maxWidth: 700, mx: 'auto' }}>
            Trusted by thousands of students, companies, and educational institutions
          </Typography>
        </Box>

        <Grid container spacing={4}>
          {testimonials.map((testimonial, index) => (
            <Grid item xs={12} md={4} key={index}>
              <Card sx={{ height: '100%', transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-8px)', boxShadow: 6 } }}>
                <CardContent sx={{ p: 4 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar sx={{ bgcolor: 'primary.main', width: 64, height: 64, mr: 2, fontSize: '1.5rem' }}>
                      {testimonial.avatar}
                    </Avatar>
                    <Box>
                      <Typography variant="h6" fontWeight="bold">
                        {testimonial.name}
                      </Typography>
                      <Typography variant="body2" color="primary.main" fontWeight="500">
                        {testimonial.role}
                      </Typography>
                    </Box>
                  </Box>
                  <Typography variant="body1" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                    "{testimonial.content}"
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* CTA Section */}
      <Box
        sx={{
          bgcolor: 'primary.dark',
          color: 'white',
          py: 8,
          borderRadius: '40px 40px 0 0',
        }}
      >
        <Container maxWidth="lg" sx={{ textAlign: 'center' }}>
          <Typography variant="h2" gutterBottom fontWeight="bold" sx={{ fontSize: { xs: '2rem', md: '3rem' } }}>
            Ready to Start Your Placement Journey?
          </Typography>
          <Typography variant="h5" paragraph sx={{ opacity: 0.9, mb: 4 }}>
            Join thousands of students and companies already using ICIMS
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              size="large"
              onClick={handleGetStarted}
              sx={{
                bgcolor: 'white',
                color: 'primary.dark',
                px: 6,
                py: 2,
                fontSize: '1.1rem',
                '&:hover': { bgcolor: 'grey.100' },
              }}
            >
              Create Free Account
            </Button>
            <Button
              variant="outlined"
              size="large"
              component={Link}
              to="/contact"
              sx={{
                color: 'white',
                borderColor: 'white',
                px: 6,
                py: 2,
                fontSize: '1.1rem',
                '&:hover': {
                  borderColor: 'white',
                  bgcolor: 'rgba(255,255,255,0.1)',
                },
              }}
            >
              Contact Sales
            </Button>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default Home;