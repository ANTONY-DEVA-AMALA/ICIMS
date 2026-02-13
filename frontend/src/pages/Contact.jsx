import React, { useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Grid,
  Paper,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Snackbar,
  Divider,
  Avatar,
} from '@mui/material';
import {
  Email as EmailIcon,
  Phone as PhoneIcon,
  LocationOn as LocationIcon,
  Send as SendIcon,
  Business as BusinessIcon,
  AccessTime as AccessTimeIcon,
} from '@mui/icons-material';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: '',
    subject: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // In production, this would send an email or save to database
    console.log('Contact form submitted:', formData);
    setSubmitted(true);
    setSnackbar({
      open: true,
      message: 'Thank you for contacting us! We will get back to you soon.',
      severity: 'success',
    });
    setFormData({
      name: '',
      email: '',
      role: '',
      subject: '',
      message: '',
    });
  };

  const contactInfo = [
    {
      icon: <EmailIcon sx={{ fontSize: 30 }} />,
      title: 'Email',
      details: ['support@icims.com', 'admissions@icims.com'],
      action: 'Send us an email',
      link: 'mailto:support@icims.com',
    },
    {
      icon: <PhoneIcon sx={{ fontSize: 30 }} />,
      title: 'Phone',
      details: ['+91 98765 43210', '+91 12345 67890'],
      action: 'Call us',
      link: 'tel:+919876543210',
    },
    {
      icon: <LocationIcon sx={{ fontSize: 30 }} />,
      title: 'Office',
      details: ['123 Tech Park, Whitefield', 'Bangalore, Karnataka 560066'],
      action: 'Get directions',
      link: 'https://maps.google.com',
    },
    {
      icon: <AccessTimeIcon sx={{ fontSize: 30 }} />,
      title: 'Working Hours',
      details: ['Monday - Friday: 9:00 AM - 6:00 PM', 'Saturday: 10:00 AM - 4:00 PM'],
      action: 'Closed on Sundays',
      link: null,
    },
  ];

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      {/* Header */}
      <Box sx={{ textAlign: 'center', mb: 6 }}>
        <Typography variant="h2" gutterBottom fontWeight="bold" color="primary.main">
          Get in Touch
        </Typography>
        <Typography variant="h5" color="text.secondary" paragraph>
          Have questions about ICIMS? We're here to help!
        </Typography>
        <Divider sx={{ my: 4 }} />
      </Box>

      <Grid container spacing={4}>
        {/* Contact Information */}
        <Grid item xs={12} md={5}>
          <Typography variant="h4" gutterBottom fontWeight="bold">
            Contact Information
          </Typography>
          <Typography variant="body1" color="text.secondary" paragraph sx={{ mb: 4 }}>
            Feel free to reach out to us through any of these channels. We typically respond within 24 hours.
          </Typography>

          <Grid container spacing={3}>
            {contactInfo.map((info, index) => (
              <Grid item xs={12} key={index}>
                <Paper
                  sx={{
                    p: 2,
                    display: 'flex',
                    alignItems: 'flex-start',
                    transition: 'transform 0.2s',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: 3,
                    },
                  }}
                >
                  <Avatar
                    sx={{
                      bgcolor: 'primary.main',
                      width: 56,
                      height: 56,
                      mr: 2,
                    }}
                  >
                    {info.icon}
                  </Avatar>
                  <Box>
                    <Typography variant="h6" gutterBottom>
                      {info.title}
                    </Typography>
                    {info.details.map((detail, idx) => (
                      <Typography key={idx} variant="body2" color="text.secondary">
                        {detail}
                      </Typography>
                    ))}
                    {info.link && (
                      <Button
                        size="small"
                        sx={{ mt: 1 }}
                        href={info.link}
                        target={info.link.startsWith('http') ? '_blank' : '_self'}
                      >
                        {info.action}
                      </Button>
                    )}
                  </Box>
                </Paper>
              </Grid>
            ))}
          </Grid>

          {/* Office Location Map */}
          <Box sx={{ mt: 4 }}>
            <Typography variant="h6" gutterBottom>
              Our Location
            </Typography>
            <Paper sx={{ p: 1, height: 200 }}>
              <Box
                component="iframe"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3887.985472591827!2d77.6208!3d12.9716!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTLCsDU4JzE3LjYiTiA3N8KwMzcnMTQuOSJF!5e0!3m2!1sen!2sin!4v1620000000000!5m2!1sen!2sin"
                title="Office Location"
                sx={{
                  width: '100%',
                  height: '100%',
                  border: 'none',
                  borderRadius: 1,
                }}
                allowFullScreen
                loading="lazy"
              />
            </Paper>
          </Box>
        </Grid>

        {/* Contact Form */}
        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 4 }}>
            <Typography variant="h4" gutterBottom fontWeight="bold">
              Send us a Message
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph sx={{ mb: 4 }}>
              Fill out the form below and we'll get back to you as soon as possible.
            </Typography>

            {submitted && (
              <Alert severity="success" sx={{ mb: 3 }}>
                Thank you for contacting us! We'll respond within 24 hours.
              </Alert>
            )}

            <form onSubmit={handleSubmit}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Your Name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Email Address"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </Grid>
                <Grid item xs={12}>
                  <FormControl fullWidth required>
                    <InputLabel>I am a...</InputLabel>
                    <Select
                      name="role"
                      value={formData.role}
                      label="I am a..."
                      onChange={handleChange}
                    >
                      <MenuItem value="student">Student</MenuItem>
                      <MenuItem value="company">Company Representative</MenuItem>
                      <MenuItem value="college">College Administrator</MenuItem>
                      <MenuItem value="other">Other</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Message"
                    name="message"
                    multiline
                    rows={6}
                    value={formData.message}
                    onChange={handleChange}
                    required
                  />
                </Grid>
                <Grid item xs={12}>
                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    startIcon={<SendIcon />}
                    fullWidth
                    sx={{ py: 1.5 }}
                  >
                    Send Message
                  </Button>
                </Grid>
              </Grid>
            </form>

            {/* FAQ Note */}
            <Box sx={{ mt: 4, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
              <Typography variant="subtitle2" gutterBottom>
                💡 Frequently Asked Questions
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Check out our FAQ section for quick answers to common questions. 
                For specific inquiries, please use the contact form above.
              </Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default Contact;