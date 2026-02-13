import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { studentAPI } from '../../services/api';
import {
  Container,
  Paper,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  CardActions,
  Avatar,
  Chip,
  Button,
  LinearProgress,
  Tab,
  Tabs,
  Divider,
  Alert,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Work as WorkIcon,
  LocationOn,
  CalendarToday,
  AccessTime,
  CheckCircle,
  Cancel,
  Visibility,
  Schedule,
  TrendingUp,
} from '@mui/icons-material';
import { formatDistance } from 'date-fns';

const TabPanel = ({ children, value, index }) => (
  <div hidden={value !== index}>
    {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
  </div>
);

const StudentApplications = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [applications, setApplications] = useState([]);
  const [tabValue, setTabValue] = useState(0);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const response = await studentAPI.getApplications();
      setApplications(response.data.data);
    } catch (error) {
      console.error('Failed to fetch applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Applied': return 'info';
      case 'Viewed': return 'warning';
      case 'Shortlisted': return 'success';
      case 'Rejected': return 'error';
      case 'Hired': return 'primary';
      default: return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Applied': return <AccessTime />;
      case 'Viewed': return <Visibility />;
      case 'Shortlisted': return <TrendingUp />;
      case 'Rejected': return <Cancel />;
      case 'Hired': return <CheckCircle />;
      default: return <WorkIcon />;
    }
  };

  const filteredApplications = applications.filter(app => {
    if (tabValue === 0) return true;
    if (tabValue === 1) return app.status === 'Applied' || app.status === 'Viewed';
    if (tabValue === 2) return app.status === 'Shortlisted';
    if (tabValue === 3) return app.status === 'Hired';
    if (tabValue === 4) return app.status === 'Rejected';
    return true;
  });

  const stats = {
    total: applications.length,
    pending: applications.filter(app => app.status === 'Applied' || app.status === 'Viewed').length,
    shortlisted: applications.filter(app => app.status === 'Shortlisted').length,
    hired: applications.filter(app => app.status === 'Hired').length,
    rejected: applications.filter(app => app.status === 'Rejected').length,
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <LinearProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          My Applications
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Track the status of your job and internship applications
        </Typography>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={2.4}>
          <Paper
            sx={{
              p: 2,
              textAlign: 'center',
              bgcolor: 'primary.light',
              color: 'white',
            }}
          >
            <Typography variant="h4">{stats.total}</Typography>
            <Typography variant="body2">Total</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <Paper
            sx={{
              p: 2,
              textAlign: 'center',
              bgcolor: 'warning.light',
              color: 'white',
            }}
          >
            <Typography variant="h4">{stats.pending}</Typography>
            <Typography variant="body2">Pending</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <Paper
            sx={{
              p: 2,
              textAlign: 'center',
              bgcolor: 'success.light',
              color: 'white',
            }}
          >
            <Typography variant="h4">{stats.shortlisted}</Typography>
            <Typography variant="body2">Shortlisted</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <Paper
            sx={{
              p: 2,
              textAlign: 'center',
              bgcolor: 'info.light',
              color: 'white',
            }}
          >
            <Typography variant="h4">{stats.hired}</Typography>
            <Typography variant="body2">Hired</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <Paper
            sx={{
              p: 2,
              textAlign: 'center',
              bgcolor: 'error.light',
              color: 'white',
            }}
          >
            <Typography variant="h4">{stats.rejected}</Typography>
            <Typography variant="body2">Rejected</Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={tabValue}
          onChange={(e, v) => setTabValue(v)}
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab label="All Applications" />
          <Tab label="Pending" />
          <Tab label="Shortlisted" />
          <Tab label="Hired" />
          <Tab label="Rejected" />
        </Tabs>
      </Paper>

      {/* Applications List */}
      <Grid container spacing={3}>
        {filteredApplications.length > 0 ? (
          filteredApplications.map((application) => (
            <Grid item xs={12} key={application._id}>
              <Card>
                <CardContent>
                  <Grid container spacing={3}>
                    {/* Company Info */}
                    <Grid item xs={12} md={3}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Avatar
                          src={application.opportunity?.company?.companyInfo?.logoUrl}
                          sx={{ width: 60, height: 60, mr: 2 }}
                        >
                          <WorkIcon />
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle1" fontWeight="bold">
                            {application.opportunity?.company?.companyInfo?.name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {application.opportunity?.company?.companyInfo?.industry}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>

                    {/* Job Details */}
                    <Grid item xs={12} md={4}>
                      <Typography variant="h6" gutterBottom>
                        {application.opportunity?.title}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <LocationOn sx={{ fontSize: 16, mr: 0.5, color: 'text.secondary' }} />
                        <Typography variant="body2" color="text.secondary">
                          {application.opportunity?.location}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <CalendarToday sx={{ fontSize: 16, mr: 0.5, color: 'text.secondary' }} />
                        <Typography variant="body2" color="text.secondary">
                          Applied {formatDistance(new Date(application.appliedAt), new Date(), { addSuffix: true })}
                        </Typography>
                      </Box>
                    </Grid>

                    {/* Status */}
                    <Grid item xs={12} md={3}>
                      <Box sx={{ display: 'flex', alignItems: 'center', height: '100%' }}>
                        <Chip
                          icon={getStatusIcon(application.status)}
                          label={application.status}
                          color={getStatusColor(application.status)}
                          sx={{ fontWeight: 'bold', px: 1 }}
                        />
                        {application.interviewSchedule && (
                          <Tooltip title={`Interview: ${new Date(application.interviewSchedule.date).toLocaleDateString()}`}>
                            <Chip
                              icon={<Schedule />}
                              label="Scheduled"
                              color="secondary"
                              sx={{ ml: 1 }}
                            />
                          </Tooltip>
                        )}
                      </Box>
                    </Grid>

                    {/* Actions */}
                    <Grid item xs={12} md={2}>
                      <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <Button
                          variant="outlined"
                          onClick={() => navigate(`/student/opportunities/${application.opportunity?._id}`)}
                        >
                          View Job
                        </Button>
                      </Box>
                    </Grid>
                  </Grid>

                  {/* Interview Details */}
                  {application.interviewSchedule && (
                    <>
                      <Divider sx={{ my: 2 }} />
                      <Box sx={{ bgcolor: 'action.hover', p: 2, borderRadius: 1 }}>
                        <Typography variant="subtitle2" gutterBottom color="primary">
                          Interview Scheduled
                        </Typography>
                        <Grid container spacing={2}>
                          <Grid item xs={12} sm={4}>
                            <Typography variant="body2" color="text.secondary">
                              Date: {new Date(application.interviewSchedule.date).toLocaleDateString()}
                            </Typography>
                          </Grid>
                          <Grid item xs={12} sm={4}>
                            <Typography variant="body2" color="text.secondary">
                              Time: {application.interviewSchedule.time}
                            </Typography>
                          </Grid>
                          <Grid item xs={12} sm={4}>
                            <Typography variant="body2" color="text.secondary">
                              Mode: {application.interviewSchedule.mode}
                            </Typography>
                          </Grid>
                          {application.interviewSchedule.link && (
                            <Grid item xs={12}>
                              <Typography variant="body2" color="text.secondary">
                                Link: <a href={application.interviewSchedule.link} target="_blank" rel="noopener noreferrer">{application.interviewSchedule.link}</a>
                              </Typography>
                            </Grid>
                          )}
                        </Grid>
                      </Box>
                    </>
                  )}

                  {/* Feedback */}
                  {application.feedback && (
                    <Box sx={{ mt: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        Feedback
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {application.feedback.comments}
                      </Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))
        ) : (
          <Grid item xs={12}>
            <Paper sx={{ p: 5, textAlign: 'center' }}>
              <WorkIcon sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" gutterBottom>
                No applications found
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                You haven't applied to any opportunities yet.
              </Typography>
              <Button
                variant="contained"
                onClick={() => navigate('/student/opportunities')}
              >
                Browse Opportunities
              </Button>
            </Paper>
          </Grid>
        )}
      </Grid>
    </Container>
  );
};

export default StudentApplications;