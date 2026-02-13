import React from 'react';
import { Link } from 'react-router-dom';
import { Container, Typography, Box, Button, Paper } from '@mui/material';
import {
  Error as ErrorIcon,
  Home as HomeIcon,
  ArrowBack as ArrowBackIcon,
} from '@mui/icons-material';

const NotFound = () => {
  return (
    <Container maxWidth="md" sx={{ py: 8 }}>
      <Paper
        elevation={3}
        sx={{
          p: 6,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
        }}
      >
        <ErrorIcon sx={{ fontSize: 100, color: 'error.main', mb: 2 }} />
        
        <Typography variant="h1" component="h1" gutterBottom fontWeight="bold" color="error.main">
          404
        </Typography>
        
        <Typography variant="h4" gutterBottom fontWeight="bold">
          Page Not Found
        </Typography>
        
        <Typography variant="body1" color="text.secondary" paragraph sx={{ mb: 4, maxWidth: 500 }}>
          Oops! The page you are looking for might have been removed, had its name changed,
          or is temporarily unavailable.
        </Typography>

        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: 'center' }}>
          <Button
            component={Link}
            to="/"
            variant="contained"
            size="large"
            startIcon={<HomeIcon />}
          >
            Go to Homepage
          </Button>
          
          <Button
            component={Link}
            to="/contact"
            variant="outlined"
            size="large"
            startIcon={<ArrowBackIcon />}
          >
            Contact Support
          </Button>
        </Box>

        <Box sx={{ mt: 4 }}>
          <Typography variant="body2" color="text.secondary">
            Need help? Check out our{' '}
            <Link to="/about" style={{ color: 'inherit' }}>
              About page
            </Link>{' '}
            or{' '}
            <Link to="/contact" style={{ color: 'inherit' }}>
              Contact us
            </Link>
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
};

export default NotFound;