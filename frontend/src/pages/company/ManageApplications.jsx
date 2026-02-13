import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { companyAPI } from '../../services/api';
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
  TextField,
  InputAdornment,
  Menu,
  MenuItem,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  Rating,
  FormControl,
  InputLabel,
  Select,
  Alert,
  Tab,
  Tabs,
  TablePagination,
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterIcon,
  Visibility as VisibilityIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Schedule as ScheduleIcon,
  TrendingUp as TrendingUpIcon,
  Person as PersonIcon,
  School as SchoolIcon,
  Work as WorkIcon,
  AttachMoney,
  Email,
  Phone,
  Download as DownloadIcon,
} from '@mui/icons-material';
import { format, formatDistance } from 'date-fns';

const TabPanel = ({ children, value, index }) => (
  <div hidden={value !== index}>
    {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
  </div>
);

const ManageApplications = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [opportunity, setOpportunity] = useState(null);
  const [applications, setApplications] = useState([]);
  const [filteredApplications, setFilteredApplications] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [tabValue, setTabValue] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [statusDialog, setStatusDialog] = useState({ open: false, application: null });
  const [interviewDialog, setInterviewDialog] = useState({ open: false, application: null });
  const [interviewData, setInterviewData] = useState({
    date: '',
    time: '',
    mode: 'Online',
    link: '',
    venue: '',
  });

  useEffect(() => {
    fetchData();
  }, [id]);

  useEffect(() => {
    filterApplications();
  }, [applications, searchTerm, statusFilter, tabValue]);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch opportunity details
      const oppResponse = await companyAPI.getOpportunities();
      const opp = oppResponse.data.data.find(o => o._id === id);
      setOpportunity(opp);

      // Fetch applications
      const appsResponse = await companyAPI.getApplications(id);
      setApplications(appsResponse.data.data);
      setFilteredApplications(appsResponse.data.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterApplications = () => {
    let filtered = [...applications];

    // Filter by tab
    if (tabValue === 1) {
      filtered = filtered.filter(app => app.status === 'Applied');
    } else if (tabValue === 2) {
      filtered = filtered.filter(app => app.status === 'Viewed');
    } else if (tabValue === 3) {
      filtered = filtered.filter(app => app.status === 'Shortlisted');
    } else if (tabValue === 4) {
      filtered = filtered.filter(app => app.status === 'Rejected');
    } else if (tabValue === 5) {
      filtered = filtered.filter(app => app.status === 'Hired');
    }

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (app) =>
          app.student?.personalInfo?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          app.student?.academicInfo?.rollNo?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter((app) => app.status === statusFilter);
    }

    // Sort by applied date (newest first)
    filtered.sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt));

    setFilteredApplications(filtered);
  };

  const handleStatusUpdate = async (applicationId, newStatus, notes) => {
    try {
      await companyAPI.updateApplicationStatus(applicationId, newStatus, notes);
      
      // Update local state
      setApplications(applications.map(app => 
        app._id === applicationId 
          ? { ...app, status: newStatus, notes, statusUpdatedAt: new Date() }
          : app
      ));
      
      setStatusDialog({ open: false, application: null });
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  const handleScheduleInterview = async () => {
    try {
      await companyAPI.scheduleInterview(
        interviewDialog.application._id,
        interviewData
      );
      
      // Update local state
      setApplications(applications.map(app => 
        app._id === interviewDialog.application._id 
          ? { 
              ...app, 
              status: 'Shortlisted',
              interviewSchedule: interviewData,
              statusUpdatedAt: new Date()
            }
          : app
      ));
      
      setInterviewDialog({ open: false, application: null });
      setInterviewData({ date: '', time: '', mode: 'Online', link: '', venue: '' });
    } catch (error) {
      console.error('Failed to schedule interview:', error);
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
      case 'Applied': return <ScheduleIcon />;
      case 'Viewed': return <VisibilityIcon />;
      case 'Shortlisted': return <TrendingUpIcon />;
      case 'Rejected': return <CancelIcon />;
      case 'Hired': return <CheckCircleIcon />;
      default: return <WorkIcon />;
    }
  };

  const stats = {
    total: applications.length,
    applied: applications.filter(a => a.status === 'Applied').length,
    viewed: applications.filter(a => a.status === 'Viewed').length,
    shortlisted: applications.filter(a => a.status === 'Shortlisted').length,
    rejected: applications.filter(a => a.status === 'Rejected').length,
    hired: applications.filter(a => a.status === 'Hired').length,
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <LinearProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h4" gutterBottom>
              {opportunity?.title}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Chip
                icon={<WorkIcon />}
                label={opportunity?.type}
                color="primary"
                size="small"
              />
              <Chip
                icon={<LocationOn />}
                label={opportunity?.location}
                size="small"
              />
              <Chip
                icon={<PeopleIcon />}
                label={`${opportunity?.openings} openings`}
                size="small"
              />
              {opportunity?.salary?.isDisclosed && (
                <Chip
                  icon={<AttachMoney />}
                  label={`${opportunity.salary.min.toLocaleString()} - ${opportunity.salary.max.toLocaleString()}`}
                  size="small"
                />
              )}
            </Box>
          </Box>
          <Button
            variant="outlined"
            onClick={() => navigate('/company/manage-opportunities')}
          >
            Back to Opportunities
          </Button>
        </Box>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={2}>
          <Paper sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h4" color="primary">
              {stats.total}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Total
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'info.light', color: 'white' }}>
            <Typography variant="h4">{stats.applied}</Typography>
            <Typography variant="body2">Applied</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'warning.light', color: 'white' }}>
            <Typography variant="h4">{stats.viewed}</Typography>
            <Typography variant="body2">Viewed</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'success.light', color: 'white' }}>
            <Typography variant="h4">{stats.shortlisted}</Typography>
            <Typography variant="body2">Shortlisted</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'error.light', color: 'white' }}>
            <Typography variant="h4">{stats.rejected}</Typography>
            <Typography variant="body2">Rejected</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'primary.light', color: 'white' }}>
            <Typography variant="h4">{stats.hired}</Typography>
            <Typography variant="body2">Hired</Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Tabs and Search */}
      <Paper sx={{ mb: 3 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
            <Tab label={`All (${stats.total})`} />
            <Tab label={`Applied (${stats.applied})`} />
            <Tab label={`Viewed (${stats.viewed})`} />
            <Tab label={`Shortlisted (${stats.shortlisted})`} />
            <Tab label={`Rejected (${stats.rejected})`} />
            <Tab label={`Hired (${stats.hired})`} />
          </Tabs>
        </Box>

        <Box sx={{ p: 2 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search by name or roll number..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select
                  value={statusFilter}
                  label="Status"
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <MenuItem value="all">All Status</MenuItem>
                  <MenuItem value="Applied">Applied</MenuItem>
                  <MenuItem value="Viewed">Viewed</MenuItem>
                  <MenuItem value="Shortlisted">Shortlisted</MenuItem>
                  <MenuItem value="Rejected">Rejected</MenuItem>
                  <MenuItem value="Hired">Hired</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={2}>
              <Typography variant="body2" color="text.secondary">
                {filteredApplications.length} applications
              </Typography>
            </Grid>
          </Grid>
        </Box>
      </Paper>

      {/* Applications Grid */}
      <Grid container spacing={3}>
        {filteredApplications
          .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
          .map((application) => (
            <Grid item xs={12} key={application._id}>
              <Card>
                <CardContent>
                  <Grid container spacing={2}>
                    {/* Student Info */}
                    <Grid item xs={12} md={3}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Avatar
                          sx={{ width: 60, height: 60, mr: 2, bgcolor: 'primary.main' }}
                        >
                          {application.student?.personalInfo?.name?.charAt(0) || 'S'}
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle1" fontWeight="bold">
                            {application.student?.personalInfo?.name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {application.student?.academicInfo?.rollNo}
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.5 }}>
                            <SchoolIcon sx={{ fontSize: 14, mr: 0.5, color: 'text.secondary' }} />
                            <Typography variant="caption">
                              {application.student?.academicInfo?.department} • Batch {application.student?.academicInfo?.batch}
                            </Typography>
                          </Box>
                        </Box>
                      </Box>
                    </Grid>

                    {/* Application Details */}
                    <Grid item xs={12} md={3}>
                      <Typography variant="subtitle2" gutterBottom color="text.secondary">
                        Application Details
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <Chip
                          icon={getStatusIcon(application.status)}
                          label={application.status}
                          size="small"
                          color={getStatusColor(application.status)}
                        />
                      </Box>
                      <Typography variant="caption" color="text.secondary" display="block">
                        Applied: {formatDistance(new Date(application.appliedAt), new Date(), { addSuffix: true })}
                      </Typography>
                      {application.statusUpdatedAt && (
                        <Typography variant="caption" color="text.secondary" display="block">
                          Updated: {formatDistance(new Date(application.statusUpdatedAt), new Date(), { addSuffix: true })}
                        </Typography>
                      )}
                    </Grid>

                    {/* Academic Info */}
                    <Grid item xs={12} md={2}>
                      <Typography variant="subtitle2" gutterBottom color="text.secondary">
                        Academics
                      </Typography>
                      <Typography variant="body2">
                        CGPA: {application.student?.academicInfo?.cgpa}
                      </Typography>
                      <Typography variant="body2" color={application.student?.academicInfo?.backlogs > 0 ? 'error' : 'success'}>
                        Backlogs: {application.student?.academicInfo?.backlogs || 0}
                      </Typography>
                    </Grid>

                    {/* Skills */}
                    <Grid item xs={12} md={2}>
                      <Typography variant="subtitle2" gutterBottom color="text.secondary">
                        Skills
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {application.student?.skills?.slice(0, 3).map((skill, idx) => (
                          <Chip
                            key={idx}
                            label={skill.name || skill}
                            size="small"
                            variant="outlined"
                          />
                        ))}
                        {application.student?.skills?.length > 3 && (
                          <Chip
                            label={`+${application.student.skills.length - 3}`}
                            size="small"
                            variant="outlined"
                          />
                        )}
                      </Box>
                    </Grid>

                    {/* Actions */}
                    <Grid item xs={12} md={2}>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<VisibilityIcon />}
                          onClick={() => navigate(`/company/applications/${application._id}`)}
                          fullWidth
                        >
                          View Profile
                        </Button>
                        <Button
                          variant="contained"
                          size="small"
                          color="primary"
                          onClick={() => setStatusDialog({ open: true, application })}
                          fullWidth
                        >
                          Update Status
                        </Button>
                      </Box>
                    </Grid>
                  </Grid>

                  {/* Interview Schedule */}
                  {application.interviewSchedule && (
                    <Box sx={{ mt: 2, p: 2, bgcolor: 'success.light', borderRadius: 1 }}>
                      <Typography variant="subtitle2" color="success.dark" gutterBottom>
                        <ScheduleIcon sx={{ fontSize: 16, mr: 0.5, verticalAlign: 'middle' }} />
                        Interview Scheduled
                      </Typography>
                      <Grid container spacing={2}>
                        <Grid item xs={12} sm={3}>
                          <Typography variant="caption" color="text.secondary">
                            Date: {new Date(application.interviewSchedule.date).toLocaleDateString()}
                          </Typography>
                        </Grid>
                        <Grid item xs={12} sm={3}>
                          <Typography variant="caption" color="text.secondary">
                            Time: {application.interviewSchedule.time}
                          </Typography>
                        </Grid>
                        <Grid item xs={12} sm={3}>
                          <Typography variant="caption" color="text.secondary">
                            Mode: {application.interviewSchedule.mode}
                          </Typography>
                        </Grid>
                        <Grid item xs={12} sm={3}>
                          {application.interviewSchedule.link ? (
                            <Button
                              size="small"
                              href={application.interviewSchedule.link}
                              target="_blank"
                            >
                              Join Meeting
                            </Button>
                          ) : (
                            <Typography variant="caption" color="text.secondary">
                              Venue: {application.interviewSchedule.venue}
                            </Typography>
                          )}
                        </Grid>
                      </Grid>
                    </Box>
                  )}

                  {/* Notes */}
                  {application.notes && (
                    <Box sx={{ mt: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                      <Typography variant="caption" color="text.secondary">
                        Notes: {application.notes}
                      </Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}

        {filteredApplications.length === 0 && (
          <Grid item xs={12}>
            <Paper sx={{ p: 5, textAlign: 'center' }}>
              <PeopleIcon sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" gutterBottom>
                No applications found
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {searchTerm 
                  ? 'Try adjusting your search criteria'
                  : 'No applications have been submitted for this position yet'}
              </Typography>
            </Paper>
          </Grid>
        )}
      </Grid>

      {/* Pagination */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25, 50]}
          component="div"
          count={filteredApplications.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(e, newPage) => setPage(newPage)}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
        />
      </Box>

      {/* Status Update Dialog */}
      <Dialog
        open={statusDialog.open}
        onClose={() => setStatusDialog({ open: false, application: null })}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Update Application Status</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Applicant: {statusDialog.application?.student?.personalInfo?.name}
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Position: {statusDialog.application?.opportunity?.title}
            </Typography>
            
            <FormControl fullWidth sx={{ mt: 2 }}>
              <InputLabel>Status</InputLabel>
              <Select
                value={statusDialog.application?.status || ''}
                label="Status"
                onChange={(e) => {
                  const updatedApp = { ...statusDialog.application, status: e.target.value };
                  setStatusDialog({ ...statusDialog, application: updatedApp });
                }}
              >
                <MenuItem value="Applied">Applied</MenuItem>
                <MenuItem value="Viewed">Viewed</MenuItem>
                <MenuItem value="Shortlisted">Shortlisted</MenuItem>
                <MenuItem value="Rejected">Rejected</MenuItem>
                <MenuItem value="Hired">Hired</MenuItem>
              </Select>
            </FormControl>

            <TextField
              fullWidth
              multiline
              rows={3}
              label="Notes (optional)"
              value={statusDialog.application?.notes || ''}
              onChange={(e) => {
                const updatedApp = { ...statusDialog.application, notes: e.target.value };
                setStatusDialog({ ...statusDialog, application: updatedApp });
              }}
              sx={{ mt: 2 }}
            />

            {statusDialog.application?.status === 'Shortlisted' && (
              <Button
                fullWidth
                variant="outlined"
                sx={{ mt: 2 }}
                onClick={() => {
                  setStatusDialog({ open: false, application: null });
                  setInterviewDialog({ open: true, application: statusDialog.application });
                }}
              >
                Schedule Interview
              </Button>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStatusDialog({ open: false, application: null })}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={() => handleStatusUpdate(
              statusDialog.application._id,
              statusDialog.application.status,
              statusDialog.application.notes
            )}
          >
            Update Status
          </Button>
        </DialogActions>
      </Dialog>

      {/* Interview Schedule Dialog */}
      <Dialog
        open={interviewDialog.open}
        onClose={() => setInterviewDialog({ open: false, application: null })}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Schedule Interview</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Date"
                  type="date"
                  value={interviewData.date}
                  onChange={(e) => setInterviewData({ ...interviewData, date: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Time"
                  type="time"
                  value={interviewData.time}
                  onChange={(e) => setInterviewData({ ...interviewData, time: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Interview Mode</InputLabel>
                  <Select
                    value={interviewData.mode}
                    label="Interview Mode"
                    onChange={(e) => setInterviewData({ ...interviewData, mode: e.target.value })}
                  >
                    <MenuItem value="Online">Online</MenuItem>
                    <MenuItem value="Offline">Offline</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              {interviewData.mode === 'Online' ? (
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Meeting Link"
                    value={interviewData.link}
                    onChange={(e) => setInterviewData({ ...interviewData, link: e.target.value })}
                    placeholder="https://meet.google.com/..."
                  />
                </Grid>
              ) : (
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Venue"
                    value={interviewData.venue}
                    onChange={(e) => setInterviewData({ ...interviewData, venue: e.target.value })}
                    placeholder="Office address, room number, etc."
                  />
                </Grid>
              )}
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setInterviewDialog({ open: false, application: null })}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="primary"
            onClick={handleScheduleInterview}
          >
            Schedule Interview
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ManageApplications;