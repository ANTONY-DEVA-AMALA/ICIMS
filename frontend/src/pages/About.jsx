import React from 'react';
import { Container, Typography, Box, Grid, Paper, Avatar, Divider } from '@mui/material';
import {
  School as SchoolIcon,
  Business as BusinessIcon,
  Work as WorkIcon,
  TrendingUp as TrendingUpIcon,
  Visibility as VisionIcon,
  Flag as MissionIcon,
} from '@mui/icons-material';

const About = () => {
  const team = [
    {
      name: 'Antony Deva Amala P',
      role: 'Project Lead & Full Stack Developer',
      avatar: 'A',
      description: 'MERN Stack Developer with expertise in building scalable web applications',
    },
    {
      name: 'Dr. S. Kumar',
      role: 'Project Guide',
      avatar: 'S',
      description: 'Professor with 15+ years of experience in software engineering',
    },
    {
      name: 'Placement Cell Team',
      role: 'Domain Experts',
      avatar: 'P',
      description: 'Industry experts providing valuable insights for placement processes',
    },
  ];

  const milestones = [
    { year: '2023', event: 'Project Conception & Planning' },
    { year: '2024', event: 'Platform Development & Testing' },
    { year: '2025', event: 'Pilot Launch with Partner Colleges' },
    { year: '2026', event: 'Full Platform Release & Industry Integration' },
  ];

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      {/* Hero Section */}
      <Box sx={{ textAlign: 'center', mb: 6 }}>
        <Typography variant="h2" gutterBottom fontWeight="bold" color="primary.main">
          About ICIMS
        </Typography>
        <Typography variant="h5" color="text.secondary" paragraph>
          Bridging the gap between academic excellence and industry success
        </Typography>
        <Divider sx={{ my: 4 }} />
      </Box>

      {/* Vision & Mission */}
      <Grid container spacing={4} sx={{ mb: 6 }}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 4, height: '100%', bgcolor: 'primary.light', color: 'white' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <VisionIcon sx={{ fontSize: 40, mr: 2 }} />
              <Typography variant="h4" fontWeight="bold">
                Our Vision
              </Typography>
            </Box>
            <Typography variant="body1" sx={{ fontSize: '1.1rem', lineHeight: 1.8 }}>
              To create a seamless ecosystem where educational institutions and industries collaborate 
              effectively, empowering students with the right opportunities and companies with the best talent.
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 4, height: '100%', bgcolor: 'success.light', color: 'white' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <MissionIcon sx={{ fontSize: 40, mr: 2 }} />
              <Typography variant="h4" fontWeight="bold">
                Our Mission
              </Typography>
            </Box>
            <Typography variant="body1" sx={{ fontSize: '1.1rem', lineHeight: 1.8 }}>
              To revolutionize the placement process through technology, making it more efficient, 
              transparent, and accessible for all stakeholders involved in the recruitment ecosystem.
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* What We Offer */}
      <Typography variant="h3" align="center" gutterBottom fontWeight="bold" sx={{ mb: 4 }}>
        What We Offer
      </Typography>
      
      <Grid container spacing={4} sx={{ mb: 6 }}>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, textAlign: 'center', height: '100%' }}>
            <Avatar sx={{ bgcolor: 'primary.main', width: 80, height: 80, mx: 'auto', mb: 2 }}>
              <SchoolIcon sx={{ fontSize: 40 }} />
            </Avatar>
            <Typography variant="h5" gutterBottom fontWeight="bold">
              For Students
            </Typography>
            <Typography variant="body2" color="text.secondary">
              • Create comprehensive professional profiles<br />
              • Discover jobs and internships matching your skills<br />
              • Track applications in real-time<br />
              • Get personalized recommendations<br />
              • Access placement preparation resources
            </Typography>
          </Paper>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, textAlign: 'center', height: '100%' }}>
            <Avatar sx={{ bgcolor: 'success.main', width: 80, height: 80, mx: 'auto', mb: 2 }}>
              <BusinessIcon sx={{ fontSize: 40 }} />
            </Avatar>
            <Typography variant="h5" gutterBottom fontWeight="bold">
              For Companies
            </Typography>
            <Typography variant="body2" color="text.secondary">
              • Post job and internship opportunities<br />
              • Access verified student profiles<br />
              • Streamlined application review process<br />
              • Schedule interviews efficiently<br />
              • Build your employer brand on campus
            </Typography>
          </Paper>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, textAlign: 'center', height: '100%' }}>
            <Avatar sx={{ bgcolor: 'warning.main', width: 80, height: 80, mx: 'auto', mb: 2 }}>
              <WorkIcon sx={{ fontSize: 40 }} />
            </Avatar>
            <Typography variant="h5" gutterBottom fontWeight="bold">
              For Colleges
            </Typography>
            <Typography variant="body2" color="text.secondary">
              • Centralized placement management<br />
              • Real-time analytics and reporting<br />
              • Verify and manage company partnerships<br />
              • Track student placement progress<br />
              • Strengthen industry relationships
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Project Milestones */}
      <Paper sx={{ p: 4, mb: 6, bgcolor: 'grey.50' }}>
        <Typography variant="h4" align="center" gutterBottom fontWeight="bold">
          Project Milestones
        </Typography>
        <Grid container spacing={2} sx={{ mt: 2 }}>
          {milestones.map((milestone, index) => (
            <Grid item xs={12} md={3} key={index}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h3" color="primary.main" gutterBottom>
                  {milestone.year}
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 'medium' }}>
                  {milestone.event}
                </Typography>
              </Box>
            </Grid>
          ))}
        </Grid>
      </Paper>

      {/* Technology Stack */}
      <Typography variant="h4" align="center" gutterBottom fontWeight="bold" sx={{ mb: 4 }}>
        Technology Stack
      </Typography>
      
      <Paper sx={{ p: 4, mb: 6 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={3}>
            <Typography variant="subtitle1" fontWeight="bold" color="primary.main">
              Frontend
            </Typography>
            <Typography variant="body2">
              • React.js<br />
              • Material-UI<br />
              • Redux Toolkit<br />
              • React Router<br />
              • Axios
            </Typography>
          </Grid>
          <Grid item xs={12} md={3}>
            <Typography variant="subtitle1" fontWeight="bold" color="primary.main">
              Backend
            </Typography>
            <Typography variant="body2">
              • Node.js<br />
              • Express.js<br />
              • JWT Authentication<br />
              • RESTful APIs<br />
              • Nodemailer
            </Typography>
          </Grid>
          <Grid item xs={12} md={3}>
            <Typography variant="subtitle1" fontWeight="bold" color="primary.main">
              Database
            </Typography>
            <Typography variant="body2">
              • MongoDB<br />
              • Mongoose ODM<br />
              • Cloudinary<br />
              • Indexing & Optimization
            </Typography>
          </Grid>
          <Grid item xs={12} md={3}>
            <Typography variant="subtitle1" fontWeight="bold" color="primary.main">
              DevOps & Tools
            </Typography>
            <Typography variant="body2">
              • Git & GitHub<br />
              • Docker<br />
              • Vercel/Netlify<br />
              • Heroku/Render<br />
              • Winston Logging
            </Typography>
          </Grid>
        </Grid>
      </Paper>

      {/* Team Section */}
      <Typography variant="h4" align="center" gutterBottom fontWeight="bold" sx={{ mb: 4 }}>
        Our Team
      </Typography>
      
      <Grid container spacing={4}>
        {team.map((member, index) => (
          <Grid item xs={12} md={4} key={index}>
            <Paper sx={{ p: 3, textAlign: 'center' }}>
              <Avatar
                sx={{
                  width: 100,
                  height: 100,
                  mx: 'auto',
                  mb: 2,
                  bgcolor: 'primary.main',
                  fontSize: 40,
                }}
              >
                {member.avatar}
              </Avatar>
              <Typography variant="h6" gutterBottom fontWeight="bold">
                {member.name}
              </Typography>
              <Typography variant="subtitle2" color="primary.main" gutterBottom>
                {member.role}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {member.description}
              </Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
};

export default About;