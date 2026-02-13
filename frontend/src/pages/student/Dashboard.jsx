import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { studentAPI } from '../../services/api';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  CardActions,
  Button,
  Avatar,
  LinearProgress,
  Chip,
  IconButton,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Alert,
  Skeleton,
} from '@mui/material';
import {
  Work as WorkIcon,
  School as SchoolIcon,
  Assignment as AssignmentIcon,
  TrendingUp as TrendingUpIcon,
  ArrowForward as ArrowForwardIcon,
  LocationOn,
  CalendarToday,
  BusinessCenter,
  AccessTime,
} from '@mui/icons-material';
import { formatDistance } from 'date-fns';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalApplications: 0,
    pendingApplications: 0,
    shortlistedApplications: 0,
    hiredApplications: 0,
    rejectedApplications: 0,
  });
  const [recentApplications, setRecentApplications] = useState([]);
  const [recommendedOpportunities, setRecommendedOpportunities] = useState([]);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    fetchDashboardData();
    fetchRecommendations(); // ✅ Fetch recommendations separately
  }, []);

  // ✅ FIXED: Fetch recommendations function
  const fetchRecommendations = async () => {
    try {
      console.log('🔍 Fetching recommendations...');
      const response = await studentAPI.getRecommendations();
      console.log('✅ Recommendations received:', response.data);
      setRecommendedOpportunities(response.data.data || []);
    } catch (error) {
      console.error('❌ Failed to fetch recommendations:', error);
      // Fallback to opportunities API if recommendations endpoint doesn't exist
      try {
        const oppResponse = await studentAPI.getOpportunities({ page: 1, limit: 4 });
        setRecommendedOpportunities(oppResponse.data.opportunities || []);
      } catch (err) {
        console.error('❌ Fallback also failed:', err);
        setRecommendedOpportunities([]);
      }
    }
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch student profile
      const profileRes = await studentAPI.getProfile();
      setProfile(profileRes.data.data);

      // Fetch applications
      const applicationsRes = await studentAPI.getApplications();
      const applications = applicationsRes.data.data || [];
      
      // Calculate stats
      const stats = {
        totalApplications: applications.length,
        pendingApplications: applications.filter(app => app.status === 'Applied').length,
        shortlistedApplications: applications.filter(app => app.status === 'Shortlisted').length,
        hiredApplications: applications.filter(app => app.status === 'Hired').length,
        rejectedApplications: applications.filter(app => app.status === 'Rejected').length,
      };
      setStats(stats);
      
      // Get recent applications (last 5)
      setRecentApplications(applications.slice(0, 5));

    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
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

  const chartData = [
    { name: 'Applied', count: stats.pendingApplications },
    { name: 'Shortlisted', count: stats.shortlistedApplications },
    { name: 'Hired', count: stats.hiredApplications },
    { name: 'Rejected', count: stats.rejectedApplications },
  ];

  if (loading) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ mt: 4 }}>
          <Skeleton variant="text" width={300} height={60} />
          <Grid container spacing={3} sx={{ mt: 2 }}>
            {[1, 2, 3, 4].map((item) => (
              <Grid item xs={12} sm={6} md={3} key={item}>
                <Skeleton variant="rectangular" height={140} />
              </Grid>
            ))}
          </Grid>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Welcome Section */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          Welcome back, {profile?.personalInfo?.name || 'Student'}! 👋
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Here's what's happening with your job search today.
        </Typography>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper
            elevation={2}
            sx={{
              p: 3,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              bgcolor: 'primary.light',
              color: 'white',
            }}
          >
            <Box>
              <Typography variant="h4" fontWeight="bold">
                {stats.totalApplications}
              </Typography>
              <Typography variant="body2">Total Applications</Typography>
            </Box>
            <AssignmentIcon sx={{ fontSize: 48, opacity: 0.8 }} />
          </Paper>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Paper
            elevation={2}
            sx={{
              p: 3,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              bgcolor: 'warning.light',
              color: 'white',
            }}
          >
            <Box>
              <Typography variant="h4" fontWeight="bold">
                {stats.pendingApplications}
              </Typography>
              <Typography variant="body2">Pending Review</Typography>
            </Box>
            <AccessTime sx={{ fontSize: 48, opacity: 0.8 }} />
          </Paper>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Paper
            elevation={2}
            sx={{
              p: 3,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              bgcolor: 'success.light',
              color: 'white',
            }}
          >
            <Box>
              <Typography variant="h4" fontWeight="bold">
                {stats.shortlistedApplications}
              </Typography>
              <Typography variant="body2">Shortlisted</Typography>
            </Box>
            <TrendingUpIcon sx={{ fontSize: 48, opacity: 0.8 }} />
          </Paper>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Paper
            elevation={2}
            sx={{
              p: 3,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              bgcolor: 'info.light',
              color: 'white',
            }}
          >
            <Box>
              <Typography variant="h4" fontWeight="bold">
                {stats.hiredApplications}
              </Typography>
              <Typography variant="body2">Hired</Typography>
            </Box>
            <BusinessCenter sx={{ fontSize: 48, opacity: 0.8 }} />
          </Paper>
        </Grid>
      </Grid>

      {/* Main Content Grid */}
      <Grid container spacing={3}>
        {/* Profile Completion Card */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <SchoolIcon sx={{ mr: 1, color: 'primary.main' }} />
              <Typography variant="h6">Profile Completion</Typography>
            </Box>
            
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <Avatar
                sx={{
                  width: 80,
                  height: 80,
                  bgcolor: 'primary.main',
                  mr: 2,
                }}
              >
                {profile?.personalInfo?.name?.charAt(0) || 'S'}
              </Avatar>
              <Box>
                <Typography variant="subtitle1" fontWeight="bold">
                  {profile?.personalInfo?.name || 'Name not set'}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {profile?.academicInfo?.rollNo || 'Roll number not set'}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {profile?.academicInfo?.department || 'Department not set'} • Batch {profile?.academicInfo?.batch || 'N/A'}
                </Typography>
              </Box>
            </Box>

            <Box sx={{ mb: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2">Profile Strength</Typography>
                <Typography variant="body2" fontWeight="bold">
                  {profile?.isProfileComplete ? '100%' : '70%'}
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={profile?.isProfileComplete ? 100 : 70}
                sx={{ height: 8, borderRadius: 4 }}
              />
            </Box>

            {!profile?.isProfileComplete && (
              <Alert severity="info" sx={{ mt: 2 }}>
                Complete your profile to increase your chances of getting hired!
                <Button
                  size="small"
                  sx={{ ml: 1 }}
                  onClick={() => navigate('/student/profile')}
                >
                  Update Now
                </Button>
              </Alert>
            )}

            <Box sx={{ mt: 3 }}>
              <Typography variant="subtitle2" gutterBottom>
                Skills
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {profile?.skills?.length > 0 ? (
                  profile.skills.map((skill, index) => (
                    <Chip
                      key={index}
                      label={typeof skill === 'object' ? skill.name : skill}
                      size="small"
                      color="primary"
                      variant="outlined"
                    />
                  ))
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    No skills added yet
                  </Typography>
                )}
              </Box>
            </Box>
          </Paper>
        </Grid>

        {/* Application Chart */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom>
              Application Status Overview
            </Typography>
            <Box sx={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>

        {/* Recent Applications */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">Recent Applications</Typography>
              <Button
                endIcon={<ArrowForwardIcon />}
                onClick={() => navigate('/student/applications')}
              >
                View All
              </Button>
            </Box>
            
            <List>
              {recentApplications.length > 0 ? (
                recentApplications.map((app, index) => (
                  <React.Fragment key={app._id}>
                    <ListItem
                      alignItems="flex-start"
                      button
                      onClick={() => navigate(`/student/opportunities/${app.opportunity?._id}`)}
                    >
                      <ListItemAvatar>
                        <Avatar src={app.opportunity?.company?.companyInfo?.logoUrl}>
                          <WorkIcon />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                            <Typography variant="subtitle2">
                              {app.opportunity?.title || 'Unknown Position'}
                            </Typography>
                            <Chip
                              label={app.status}
                              size="small"
                              color={getStatusColor(app.status)}
                              sx={{ height: 20, fontSize: '0.7rem' }}
                            />
                          </Box>
                        }
                        secondary={
                          <>
                            <Typography variant="body2" component="span" color="text.primary">
                              {app.opportunity?.company?.companyInfo?.name || 'Unknown Company'}
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.5, flexWrap: 'wrap' }}>
                              <LocationOn sx={{ fontSize: 14, mr: 0.5, color: 'text.secondary' }} />
                              <Typography variant="caption" color="text.secondary">
                                {app.opportunity?.location || 'Location N/A'}
                              </Typography>
                              <CalendarToday sx={{ fontSize: 14, ml: 2, mr: 0.5, color: 'text.secondary' }} />
                              <Typography variant="caption" color="text.secondary">
                                {app.appliedAt ? formatDistance(new Date(app.appliedAt), new Date(), { addSuffix: true }) : 'N/A'}
                              </Typography>
                            </Box>
                          </>
                        }
                      />
                    </ListItem>
                    {index < recentApplications.length - 1 && <Divider variant="inset" component="li" />}
                  </React.Fragment>
                ))
              ) : (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <AssignmentIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="body1" color="text.secondary" gutterBottom>
                    No applications yet
                  </Typography>
                  <Button
                    variant="contained"
                    sx={{ mt: 2 }}
                    onClick={() => navigate('/student/opportunities')}
                  >
                    Browse Opportunities
                  </Button>
                </Box>
              )}
            </List>
          </Paper>
        </Grid>

        {/* Recommended Opportunities */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">Recommended for You</Typography>
              <Button
                endIcon={<ArrowForwardIcon />}
                onClick={() => navigate('/student/opportunities')}
              >
                View All
              </Button>
            </Box>

            <Grid container spacing={2}>
              {recommendedOpportunities.length > 0 ? (
                recommendedOpportunities.map((opp) => (
                  <Grid item xs={12} key={opp._id}>
                    <Card variant="outlined">
                      <CardContent>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                          <Avatar
                            src={opp.company?.companyInfo?.logoUrl}
                            sx={{ width: 40, height: 40, mr: 2 }}
                          >
                            <WorkIcon />
                          </Avatar>
                          <Box>
                            <Typography variant="subtitle1" fontWeight="bold">
                              {opp.title || 'Untitled Position'}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {opp.company?.companyInfo?.name || 'Unknown Company'}
                            </Typography>
                          </Box>
                        </Box>
                        
                        <Box sx={{ display: 'flex', gap: 2, mt: 1, flexWrap: 'wrap' }}>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <LocationOn sx={{ fontSize: 16, mr: 0.5, color: 'text.secondary' }} />
                            <Typography variant="caption">{opp.location || 'Location N/A'}</Typography>
                          </Box>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <BusinessCenter sx={{ fontSize: 16, mr: 0.5, color: 'text.secondary' }} />
                            <Typography variant="caption">{opp.type || 'N/A'}</Typography>
                          </Box>
                        </Box>

                        <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                          {opp.skillsRequired?.slice(0, 3).map((skill, idx) => (
                            <Chip key={idx} label={skill} size="small" variant="outlined" />
                          ))}
                          {opp.skillsRequired?.length > 3 && (
                            <Chip
                              label={`+${opp.skillsRequired.length - 3}`}
                              size="small"
                              variant="outlined"
                            />
                          )}
                        </Box>
                      </CardContent>
                      <CardActions>
                        <Button
                          size="small"
                          color="primary"
                          onClick={() => navigate(`/student/opportunities/${opp._id}`)}
                        >
                          View Details
                        </Button>
                        {opp.applied ? (
                          <Chip label="Applied" size="small" color="success" sx={{ ml: 'auto' }} />
                        ) : null}
                      </CardActions>
                    </Card>
                  </Grid>
                ))
              ) : (
                <Grid item xs={12}>
                  <Box sx={{ textAlign: 'center', py: 4 }}>
                    <WorkIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                    <Typography variant="body1" color="text.secondary" gutterBottom>
                      No recommended opportunities at the moment
                    </Typography>
                    <Button
                      variant="outlined"
                      sx={{ mt: 2 }}
                      onClick={() => navigate('/student/opportunities')}
                    >
                      Browse All Opportunities
                    </Button>
                  </Box>
                </Grid>
              )}
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default StudentDashboard;