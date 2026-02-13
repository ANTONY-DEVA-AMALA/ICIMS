import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  Button,
  LinearProgress,
  Chip,
  IconButton,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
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
  People as PeopleIcon,
  Business as BusinessIcon,
  Work as WorkIcon,
  Assignment as AssignmentIcon,
  Verified as VerifiedIcon,
  Pending as PendingIcon,
  TrendingUp as TrendingUpIcon,
  School as SchoolIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  ArrowForward as ArrowForwardIcon,
  Download as DownloadIcon,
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
import { useNavigate } from 'react-router-dom';
import { format, formatDistance } from 'date-fns';

const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    counts: {
      students: 0,
      companies: 0,
      opportunities: 0,
      applications: 0,
      pendingVerifications: 0,
      activeOpportunities: 0,
    },
    recentApplications: [],
    placementStats: [],
  });
  const [monthlyTrends, setMonthlyTrends] = useState([]);
  const [departmentStats, setDepartmentStats] = useState([]);
  const [companyStats, setCompanyStats] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getDashboardStats();
      setStats(response.data.data);
      
      // Generate mock data for charts (in production, this would come from API)
      generateChartData();
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateChartData = () => {
    // Monthly trends for the last 6 months
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    setMonthlyTrends(
      months.map((month, index) => ({
        month,
        students: Math.floor(Math.random() * 50) + 30,
        companies: Math.floor(Math.random() * 20) + 10,
        opportunities: Math.floor(Math.random() * 40) + 20,
      }))
    );

    // Department distribution
    setDepartmentStats([
      { name: 'CSE', value: 45 },
      { name: 'IT', value: 30 },
      { name: 'ECE', value: 25 },
      { name: 'EEE', value: 20 },
      { name: 'MECH', value: 15 },
      { name: 'CIVIL', value: 10 },
    ]);

    // Top hiring companies
    setCompanyStats([
      { name: 'Google', hires: 12 },
      { name: 'Microsoft', hires: 10 },
      { name: 'Amazon', hires: 8 },
      { name: 'TCS', hires: 15 },
      { name: 'Infosys', hires: 12 },
    ]);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Verified': return 'success';
      case 'Pending': return 'warning';
      case 'Rejected': return 'error';
      default: return 'default';
    }
  };

  if (loading) {
    return (
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Skeleton variant="text" width={300} height={60} />
        <Grid container spacing={3} sx={{ mt: 2 }}>
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <Grid item xs={12} sm={6} md={4} lg={2} key={item}>
              <Skeleton variant="rectangular" height={140} />
            </Grid>
          ))}
        </Grid>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          Admin Dashboard
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Welcome back! Here's an overview of your platform.
        </Typography>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={4} lg={2}>
          <Paper
            sx={{
              p: 2,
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
                {stats.counts.students}
              </Typography>
              <Typography variant="body2">Total Students</Typography>
            </Box>
            <SchoolIcon sx={{ fontSize: 48, opacity: 0.8 }} />
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={2}>
          <Paper
            sx={{
              p: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              bgcolor: 'secondary.main',
              color: 'white',
              transition: 'transform 0.2s',
              '&:hover': { transform: 'translateY(-4px)' },
            }}
          >
            <Box>
              <Typography variant="h4" fontWeight="bold">
                {stats.counts.companies}
              </Typography>
              <Typography variant="body2">Total Companies</Typography>
            </Box>
            <BusinessIcon sx={{ fontSize: 48, opacity: 0.8 }} />
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={2}>
          <Paper
            sx={{
              p: 2,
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
                {stats.counts.opportunities}
              </Typography>
              <Typography variant="body2">Total Jobs</Typography>
            </Box>
            <WorkIcon sx={{ fontSize: 48, opacity: 0.8 }} />
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={2}>
          <Paper
            sx={{
              p: 2,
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
                {stats.counts.applications}
              </Typography>
              <Typography variant="body2">Applications</Typography>
            </Box>
            <AssignmentIcon sx={{ fontSize: 48, opacity: 0.8 }} />
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={2}>
          <Paper
            sx={{
              p: 2,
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
                {stats.counts.activeOpportunities}
              </Typography>
              <Typography variant="body2">Active Jobs</Typography>
            </Box>
            <TrendingUpIcon sx={{ fontSize: 48, opacity: 0.8 }} />
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={2}>
          <Paper
            sx={{
              p: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              bgcolor: 'error.main',
              color: 'white',
              transition: 'transform 0.2s',
              '&:hover': { transform: 'translateY(-4px)' },
            }}
          >
            <Box>
              <Typography variant="h4" fontWeight="bold">
                {stats.counts.pendingVerifications}
              </Typography>
              <Typography variant="body2">Pending</Typography>
            </Box>
            <PendingIcon sx={{ fontSize: 48, opacity: 0.8 }} />
          </Paper>
        </Grid>
      </Grid>

      {/* Main Content Grid */}
      <Grid container spacing={3}>
        {/* Monthly Trends Chart */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6">Platform Growth Trends</Typography>
              <Chip 
                label="Last 6 months" 
                size="small" 
                color="primary" 
                variant="outlined" 
              />
            </Box>
            <Box sx={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <ChartTooltip />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="students" 
                    stroke="#2563eb" 
                    strokeWidth={2} 
                    dot={{ r: 4 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="companies" 
                    stroke="#10b981" 
                    strokeWidth={2} 
                    dot={{ r: 4 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="opportunities" 
                    stroke="#f59e0b" 
                    strokeWidth={2} 
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>

        {/* Department Distribution */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom>
              Student Distribution by Department
            </Typography>
            <Box sx={{ height: 300, display: 'flex', justifyContent: 'center' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={departmentStats}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {departmentStats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <ChartTooltip />
                </PieChart>
              </ResponsiveContainer>
            </Box>
            <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {departmentStats.map((item, index) => (
                <Box key={item.name} sx={{ display: 'flex', alignItems: 'center', mr: 2 }}>
                  <Box
                    sx={{
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      bgcolor: COLORS[index],
                      mr: 0.5,
                    }}
                  />
                  <Typography variant="caption">
                    {item.name}: {item.value}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Paper>
        </Grid>

        {/* Top Hiring Companies */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Top Hiring Companies
            </Typography>
            <Box sx={{ height: 250 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={companyStats} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis type="category" dataKey="name" />
                  <ChartTooltip />
                  <Bar dataKey="hires" fill="#2563eb" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>

        {/* Placement Stats */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Application Status Distribution
            </Typography>
            <Box sx={{ height: 250 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.placementStats}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="count"
                    label={(entry) => `${entry._id}: ${entry.count}`}
                  >
                    {stats.placementStats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <ChartTooltip />
                </PieChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>

        {/* Pending Verifications */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">
                Pending Company Verifications
              </Typography>
              {stats.counts.pendingVerifications > 0 && (
                <Button
                  endIcon={<ArrowForwardIcon />}
                  onClick={() => navigate('/admin/verify-companies')}
                >
                  View All
                </Button>
              )}
            </Box>
            
            {stats.counts.pendingVerifications > 0 ? (
              <List>
                {[1, 2, 3].map((item) => (
                  <ListItem
                    key={item}
                    secondaryAction={
                      <Button 
                        size="small" 
                        variant="outlined"
                        onClick={() => navigate('/admin/verify-companies')}
                      >
                        Review
                      </Button>
                    }
                  >
                    <ListItemAvatar>
                      <Avatar>
                        <BusinessIcon />
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={`Company Name ${item}`}
                      secondary={`Registered ${formatDistance(new Date(), new Date(), { addSuffix: true })}`}
                    />
                  </ListItem>
                ))}
              </List>
            ) : (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <CheckCircleIcon sx={{ fontSize: 48, color: 'success.main', mb: 2 }} />
                <Typography variant="body1" color="text.secondary">
                  No pending verifications
                </Typography>
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Recent Applications */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Recent Applications
            </Typography>
            
            {stats.recentApplications?.length > 0 ? (
              <List>
                {stats.recentApplications.slice(0, 5).map((app, index) => (
                  <React.Fragment key={index}>
                    <ListItem>
                      <ListItemAvatar>
                        <Avatar>
                          <SchoolIcon />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={app.student?.personalInfo?.name || 'Student'}
                        secondary={
                          <>
                            <Typography component="span" variant="body2" color="text.primary">
                              {app.opportunity?.title}
                            </Typography>
                            {` • ${app.opportunity?.company?.companyInfo?.name}`}
                          </>
                        }
                      />
                      <Chip
                        label={app.status}
                        size="small"
                        color={
                          app.status === 'Applied' ? 'info' :
                          app.status === 'Shortlisted' ? 'success' :
                          app.status === 'Rejected' ? 'error' : 'default'
                        }
                      />
                    </ListItem>
                    {index < 4 && <Divider variant="inset" component="li" />}
                  </React.Fragment>
                ))}
              </List>
            ) : (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <AssignmentIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                <Typography variant="body1" color="text.secondary">
                  No recent applications
                </Typography>
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Quick Actions */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Quick Actions
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={3}>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<PeopleIcon />}
                  onClick={() => navigate('/admin/users')}
                  sx={{ py: 2 }}
                >
                  Manage Users
                </Button>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<VerifiedIcon />}
                  onClick={() => navigate('/admin/verify-companies')}
                  sx={{ py: 2 }}
                >
                  Verify Companies
                </Button>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<WorkIcon />}
                  onClick={() => navigate('/admin/opportunities')}
                  sx={{ py: 2 }}
                >
                  View All Jobs
                </Button>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<DownloadIcon />}
                  onClick={() => navigate('/admin/reports')}
                  sx={{ py: 2 }}
                >
                  Generate Reports
                </Button>
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default AdminDashboard;