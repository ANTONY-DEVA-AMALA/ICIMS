import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { companyAPI } from '../../services/api';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
} from '@mui/material';
import {
  Business as BusinessIcon,
  Work as WorkIcon,
  People as PeopleIcon,
  Assessment as AssessmentIcon,
  Add as AddIcon,
  Visibility as VisibilityIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Schedule as ScheduleIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  ArrowForward as ArrowForwardIcon,
} from '@mui/icons-material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ChartTooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from 'recharts';
import { formatDistance, format } from 'date-fns';

const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

const CompanyDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [opportunities, setOpportunities] = useState([]);
  const [stats, setStats] = useState({
    totalOpportunities: 0,
    activeOpportunities: 0,
    totalApplications: 0,
    totalShortlisted: 0,
    totalHired: 0,
    applicationRate: 0,
  });
  const [recentApplications, setRecentApplications] = useState([]);
  const [applicationTrends, setApplicationTrends] = useState([]);
  const [verificationStatus, setVerificationStatus] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch company profile
      const profileRes = await companyAPI.getProfile();
      setProfile(profileRes.data.data);
      setVerificationStatus(profileRes.data.data.isVerified);

      // Fetch company opportunities
      const opportunitiesRes = await companyAPI.getOpportunities();
      const opps = opportunitiesRes.data.data;
      setOpportunities(opps);

      // Calculate stats
      const activeOpps = opps.filter(opp => opp.status === 'Active');
      const totalApplications = opps.reduce((sum, opp) => sum + (opp.applicationCount || 0), 0);
      const totalShortlisted = opps.reduce((sum, opp) => sum + (opp.shortlistedCount || 0), 0);
      
      setStats({
        totalOpportunities: opps.length,
        activeOpportunities: activeOpps.length,
        totalApplications,
        totalShortlisted,
        totalHired: 0, // Will be calculated from applications
        applicationRate: activeOpps.length > 0 
          ? ((totalApplications / activeOpps.length) * 10).toFixed(1) 
          : 0,
      });

      // Fetch recent applications from first few opportunities
      if (opps.length > 0) {
        const recentApps = [];
        for (const opp of opps.slice(0, 3)) {
          try {
            const appsRes = await companyAPI.getApplications(opp._id);
            const apps = appsRes.data.data.slice(0, 5);
            recentApps.push(...apps.map(app => ({ ...app, opportunity: opp })));
          } catch (error) {
            console.error(`Failed to fetch applications for ${opp._id}:`, error);
          }
        }
        setRecentApplications(recentApps.sort((a, b) => 
          new Date(b.appliedAt) - new Date(a.appliedAt)
        ).slice(0, 10));

        // Generate application trends
        const last7Days = Array.from({ length: 7 }, (_, i) => {
          const date = new Date();
          date.setDate(date.getDate() - i);
          return format(date, 'yyyy-MM-dd');
        }).reverse();

        const trends = last7Days.map(date => ({
          date: format(new Date(date), 'MMM dd'),
          applications: opps.reduce((sum, opp) => {
            // This is simplified - in production you'd have actual daily data
            return sum + Math.floor(Math.random() * 5);
          }, 0),
        }));
        setApplicationTrends(trends);
      }

    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active': return 'success';
      case 'Expired': return 'error';
      case 'Closed': return 'default';
      case 'Draft': return 'warning';
      default: return 'default';
    }
  };

  const getApplicationStatusColor = (status) => {
    switch (status) {
      case 'Applied': return 'info';
      case 'Viewed': return 'warning';
      case 'Shortlisted': return 'success';
      case 'Rejected': return 'error';
      case 'Hired': return 'primary';
      default: return 'default';
    }
  };

  const pieData = [
    { name: 'Active', value: stats.activeOpportunities },
    { name: 'Expired', value: stats.totalOpportunities - stats.activeOpportunities },
  ];

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Skeleton variant="text" width={300} height={60} />
        <Grid container spacing={3} sx={{ mt: 2 }}>
          {[1, 2, 3, 4].map((item) => (
            <Grid item xs={12} sm={6} md={3} key={item}>
              <Skeleton variant="rectangular" height={140} />
            </Grid>
          ))}
        </Grid>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Verification Alert */}
      {!verificationStatus && (
        <Alert 
          severity="warning" 
          sx={{ mb: 3 }}
          action={
            <Button color="inherit" size="small">
              Contact Support
            </Button>
          }
        >
          Your company is pending verification. You'll be able to post opportunities once verified.
        </Alert>
      )}

      {/* Welcome Section */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            Welcome back, {profile?.contactPerson?.name || 'Company'}! 👋
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {profile?.companyInfo?.name} • {profile?.companyInfo?.industry}
          </Typography>
        </Box>
        <Button
          variant="contained"
          size="large"
          startIcon={<AddIcon />}
          onClick={() => navigate('/company/post-opportunity')}
          disabled={!verificationStatus}
        >
          Post New Opportunity
        </Button>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper
            sx={{
              p: 3,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              bgcolor: 'primary.main',
              color: 'white',
              transition: 'transform 0.2s',
              '&:hover': { transform: 'translateY(-4px)' },
            }}
          >
            <Box>
              <Typography variant="h4" fontWeight="bold">
                {stats.totalOpportunities}
              </Typography>
              <Typography variant="body2">Total Jobs Posted</Typography>
            </Box>
            <WorkIcon sx={{ fontSize: 48, opacity: 0.8 }} />
          </Paper>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Paper
            sx={{
              p: 3,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              bgcolor: 'success.main',
              color: 'white',
              transition: 'transform 0.2s',
              '&:hover': { transform: 'translateY(-4px)' },
            }}
          >
            <Box>
              <Typography variant="h4" fontWeight="bold">
                {stats.activeOpportunities}
              </Typography>
              <Typography variant="body2">Active Jobs</Typography>
            </Box>
            <CheckCircleIcon sx={{ fontSize: 48, opacity: 0.8 }} />
          </Paper>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Paper
            sx={{
              p: 3,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              bgcolor: 'warning.main',
              color: 'white',
              transition: 'transform 0.2s',
              '&:hover': { transform: 'translateY(-4px)' },
            }}
          >
            <Box>
              <Typography variant="h4" fontWeight="bold">
                {stats.totalApplications}
              </Typography>
              <Typography variant="body2">Total Applications</Typography>
            </Box>
            <PeopleIcon sx={{ fontSize: 48, opacity: 0.8 }} />
          </Paper>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Paper
            sx={{
              p: 3,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              bgcolor: 'info.main',
              color: 'white',
              transition: 'transform 0.2s',
              '&:hover': { transform: 'translateY(-4px)' },
            }}
          >
            <Box>
              <Typography variant="h4" fontWeight="bold">
                {stats.totalShortlisted}
              </Typography>
              <Typography variant="body2">Shortlisted</Typography>
            </Box>
            <TrendingUpIcon sx={{ fontSize: 48, opacity: 0.8 }} />
          </Paper>
        </Grid>
      </Grid>

      {/* Main Content Grid */}
      <Grid container spacing={3}>
        {/* Company Profile Card */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <Avatar
                src={profile?.companyInfo?.logoUrl}
                sx={{ width: 80, height: 80, mr: 2 }}
              >
                <BusinessIcon />
              </Avatar>
              <Box>
                <Typography variant="h6" gutterBottom>
                  {profile?.companyInfo?.name}
                </Typography>
                <Chip
                  label={verificationStatus ? 'Verified' : 'Pending Verification'}
                  color={verificationStatus ? 'success' : 'warning'}
                  size="small"
                />
              </Box>
            </Box>

            <Divider sx={{ my: 2 }} />

            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Industry
              </Typography>
              <Typography variant="body1">{profile?.companyInfo?.industry}</Typography>
            </Box>

            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Company Size
              </Typography>
              <Typography variant="body1">{profile?.companyInfo?.size}</Typography>
            </Box>

            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Website
              </Typography>
              <Typography 
                variant="body1" 
                component="a" 
                href={profile?.companyInfo?.website}
                target="_blank"
                rel="noopener noreferrer"
                sx={{ color: 'primary.main', textDecoration: 'none' }}
              >
                {profile?.companyInfo?.website}
              </Typography>
            </Box>

            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Contact Person
              </Typography>
              <Typography variant="body1">{profile?.contactPerson?.name}</Typography>
              <Typography variant="body2" color="text.secondary">
                {profile?.contactPerson?.designation}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {profile?.contactPerson?.email}
              </Typography>
            </Box>

            <Button
              variant="outlined"
              fullWidth
              onClick={() => navigate('/company/profile')}
              sx={{ mt: 2 }}
            >
              Edit Profile
            </Button>
          </Paper>
        </Grid>

        {/* Charts Grid */}
        <Grid item xs={12} md={8}>
          <Grid container spacing={3}>
            {/* Application Trends */}
            <Grid item xs={12}>
              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Application Trends
                </Typography>
                <Box sx={{ height: 250 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={applicationTrends}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <ChartTooltip />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="applications"
                        stroke="#2563eb"
                        strokeWidth={2}
                        dot={{ r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </Box>
              </Paper>
            </Grid>

            {/* Job Status Distribution */}
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Job Status Distribution
                </Typography>
                <Box sx={{ height: 200, display: 'flex', justifyContent: 'center' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <ChartTooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2 }}>
                  {pieData.map((item, index) => (
                    <Box key={item.name} sx={{ display: 'flex', alignItems: 'center' }}>
                      <Box
                        sx={{
                          width: 12,
                          height: 12,
                          borderRadius: '50%',
                          bgcolor: COLORS[index],
                          mr: 1,
                        }}
                      />
                      <Typography variant="body2">
                        {item.name}: {item.value}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              </Paper>
            </Grid>

            {/* Quick Stats */}
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Performance Metrics
                </Typography>
                <Box sx={{ mt: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      Application Rate
                    </Typography>
                    <Typography variant="body1" fontWeight="bold">
                      {stats.applicationRate}/10
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={stats.applicationRate * 10}
                    sx={{ height: 8, borderRadius: 4, mb: 3 }}
                  />
                  
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">Conversion Rate</Typography>
                    <Typography variant="body2" fontWeight="bold">
                      {stats.totalApplications > 0
                        ? ((stats.totalShortlisted / stats.totalApplications) * 100).toFixed(1)
                        : 0}%
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={stats.totalApplications > 0
                      ? (stats.totalShortlisted / stats.totalApplications) * 100
                      : 0}
                    sx={{ height: 6, borderRadius: 4, mb: 2 }}
                    color="success"
                  />
                </Box>

                <Divider sx={{ my: 2 }} />

                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="h6" color="primary">
                      {stats.totalOpportunities}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Total Jobs
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="h6" color="success.main">
                      {stats.activeOpportunities}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Active
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="h6" color="warning.main">
                      {stats.totalApplications}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Applicants
                    </Typography>
                  </Box>
                </Box>
              </Paper>
            </Grid>
          </Grid>
        </Grid>

        {/* Active Opportunities */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6">Active Opportunities</Typography>
              <Button
                endIcon={<ArrowForwardIcon />}
                onClick={() => navigate('/company/manage-opportunities')}
              >
                View All
              </Button>
            </Box>

            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Job Title</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Posted</TableCell>
                    <TableCell>Deadline</TableCell>
                    <TableCell>Applications</TableCell>
                    <TableCell>Shortlisted</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {opportunities.filter(opp => opp.status === 'Active').slice(0, 5).map((opp) => (
                    <TableRow key={opp._id} hover>
                      <TableCell>
                        <Typography variant="body2" fontWeight="bold">
                          {opp.title}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={opp.type}
                          size="small"
                          color={opp.type === 'Full-time' ? 'primary' : 'secondary'}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="caption">
                          {formatDistance(new Date(opp.createdAt), new Date(), { addSuffix: true })}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography 
                          variant="caption"
                          color={new Date(opp.deadline) < new Date() ? 'error' : 'text.secondary'}
                        >
                          {format(new Date(opp.deadline), 'MMM dd, yyyy')}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={opp.applicationCount || 0}
                          size="small"
                          color="info"
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={opp.shortlistedCount || 0}
                          size="small"
                          color="success"
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={opp.status}
                          size="small"
                          color={getStatusColor(opp.status)}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Tooltip title="View Applications">
                          <IconButton
                            size="small"
                            onClick={() => navigate(`/company/opportunities/${opp._id}/applications`)}
                          >
                            <VisibilityIcon />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            {opportunities.filter(opp => opp.status === 'Active').length === 0 && (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <WorkIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                <Typography variant="body1" color="text.secondary">
                  No active opportunities
                </Typography>
                <Button
                  variant="contained"
                  sx={{ mt: 2 }}
                  onClick={() => navigate('/company/post-opportunity')}
                  disabled={!verificationStatus}
                >
                  Post Your First Job
                </Button>
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Recent Applications */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Recent Applications
            </Typography>

            <List>
              {recentApplications.length > 0 ? (
                recentApplications.map((app, index) => (
                  <React.Fragment key={app._id}>
                    <ListItem
                      alignItems="flex-start"
                      secondaryAction={
                        <Box>
                          <Chip
                            label={app.status}
                            size="small"
                            color={getApplicationStatusColor(app.status)}
                            sx={{ mr: 1 }}
                          />
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => navigate(`/company/applications/${app._id}`)}
                          >
                            Review
                          </Button>
                        </Box>
                      }
                    >
                      <ListItemAvatar>
                        <Avatar>
                          <PeopleIcon />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Typography variant="subtitle2">
                            {app.student?.personalInfo?.name}
                          </Typography>
                        }
                        secondary={
                          <>
                            <Typography variant="body2" component="span" color="text.primary">
                              Applied for: {app.opportunity?.title}
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.5 }}>
                              <ScheduleIcon sx={{ fontSize: 14, mr: 0.5, color: 'text.secondary' }} />
                              <Typography variant="caption" color="text.secondary">
                                {formatDistance(new Date(app.appliedAt), new Date(), { addSuffix: true })}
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
                  <PeopleIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="body1" color="text.secondary">
                    No applications received yet
                  </Typography>
                </Box>
              )}
            </List>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default CompanyDashboard;