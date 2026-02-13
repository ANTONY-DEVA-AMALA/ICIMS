import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { companyAPI, studentAPI } from '../../services/api';
import {
  Container,
  Paper,
  Typography,
  Box,
  Grid,
  Avatar,
  Chip,
  Button,
  LinearProgress,
  Divider,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Rating,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Person as PersonIcon,
  School as SchoolIcon,
  Work as WorkIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  LocationOn,
  CalendarToday,
  Description as DescriptionIcon,
  Download as DownloadIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Schedule as ScheduleIcon,
  TrendingUp as TrendingUpIcon,
  ArrowBack as ArrowBackIcon,
  LinkedIn,
  GitHub,
  Language,
} from '@mui/icons-material';
import { format, formatDistance } from 'date-fns';

const ApplicationDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [application, setApplication] = useState(null);
  const [studentProfile, setStudentProfile] = useState(null);
  const [statusDialog, setStatusDialog] = useState(false);
  const [interviewDialog, setInterviewDialog] = useState(false);
  const [feedbackDialog, setFeedbackDialog] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [notes, setNotes] = useState('');
  const [feedback, setFeedback] = useState({ rating: 0, comments: '' });
  const [interviewData, setInterviewData] = useState({
    date: '',
    time: '',
    mode: 'Online',
    link: '',
    venue: '',
  });

  useEffect(() => {
    fetchApplicationDetails();
  }, [id]);

  const fetchApplicationDetails = async () => {
    try {
      setLoading(true);
      // This would need an API endpoint to get single application
      // For now, we'll fetch all applications for the opportunity and find the one we need
      const response = await companyAPI.getApplications(application?.opportunity?._id);
      const app = response.data.data.find(a => a._id === id);
      setApplication(app);
      
      if (app) {
        // Fetch full student profile
        // This would need an API endpoint to get student profile by ID
        // For demo, we'll use the data we have
        setStudentProfile(app.student);
        setNewStatus(app.status);
        setNotes(app.notes || '');
      }
    } catch (error) {
      console.error('Failed to fetch application details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async () => {
    try {
      await companyAPI.updateApplicationStatus(id, newStatus, notes);
      setApplication({ ...application, status: newStatus, notes, statusUpdatedAt: new Date() });
      setStatusDialog(false);
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  const handleScheduleInterview = async () => {
    try {
      await companyAPI.scheduleInterview(id, interviewData);
      setApplication({
        ...application,
        status: 'Shortlisted',
        interviewSchedule: interviewData,
        statusUpdatedAt: new Date()
      });
      setInterviewDialog(false);
    } catch (error) {
      console.error('Failed to schedule interview:', error);
    }
  };

  const handleAddFeedback = async () => {
    try {
      await companyAPI.addFeedback(id, feedback);
      setApplication({ ...application, feedback });
      setFeedbackDialog(false);
    } catch (error) {
      console.error('Failed to add feedback:', error);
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

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <LinearProgress />
      </Container>
    );
  }

  if (!application) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error">Application not found</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <IconButton onClick={() => navigate(-1)} sx={{ mr: 2 }}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h4">Application Details</Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Left Column - Student Profile */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ textAlign: 'center', mb: 3 }}>
              <Avatar
                sx={{
                  width: 120,
                  height: 120,
                  mx: 'auto',
                  mb: 2,
                  bgcolor: 'primary.main',
                  fontSize: 48,
                }}
              >
                {studentProfile?.personalInfo?.name?.charAt(0) || 'S'}
              </Avatar>
              <Typography variant="h5" gutterBottom>
                {studentProfile?.personalInfo?.name}
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                {studentProfile?.academicInfo?.rollNo}
              </Typography>
              <Chip
                icon={getStatusIcon(application.status)}
                label={application.status}
                color={getStatusColor(application.status)}
                sx={{ mt: 1 }}
              />
            </Box>

            <Divider sx={{ my: 2 }} />

            {/* Contact Information */}
            <Typography variant="subtitle1" gutterBottom fontWeight="bold">
              Contact Information
            </Typography>
            <List dense>
              <ListItem>
                <ListItemIcon>
                  <EmailIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText 
                  primary={studentProfile?.user?.email}
                  secondary="Email"
                />
              </ListItem>
              {studentProfile?.personalInfo?.phone && (
                <ListItem>
                  <ListItemIcon>
                    <PhoneIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText 
                    primary={studentProfile.personalInfo.phone}
                    secondary="Phone"
                  />
                </ListItem>
              )}
              {studentProfile?.personalInfo?.address && (
                <ListItem>
                  <ListItemIcon>
                    <LocationOn fontSize="small" />
                  </ListItemIcon>
                  <ListItemText 
                    primary={studentProfile.personalInfo.address}
                    secondary="Address"
                  />
                </ListItem>
              )}
            </List>

            <Divider sx={{ my: 2 }} />

            {/* Social Links */}
            {studentProfile?.socialLinks && (
              <>
                <Typography variant="subtitle1" gutterBottom fontWeight="bold">
                  Social Profiles
                </Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  {studentProfile.socialLinks.linkedin && (
                    <Tooltip title="LinkedIn">
                      <IconButton
                        href={studentProfile.socialLinks.linkedin}
                        target="_blank"
                        color="primary"
                      >
                        <LinkedIn />
                      </IconButton>
                    </Tooltip>
                  )}
                  {studentProfile.socialLinks.github && (
                    <Tooltip title="GitHub">
                      <IconButton
                        href={studentProfile.socialLinks.github}
                        target="_blank"
                      >
                        <GitHub />
                      </IconButton>
                    </Tooltip>
                  )}
                  {studentProfile.socialLinks.portfolio && (
                    <Tooltip title="Portfolio">
                      <IconButton
                        href={studentProfile.socialLinks.portfolio}
                        target="_blank"
                      >
                        <Language />
                      </IconButton>
                    </Tooltip>
                  )}
                </Box>
              </>
            )}

            <Divider sx={{ my: 2 }} />

            {/* Resume */}
            <Typography variant="subtitle1" gutterBottom fontWeight="bold">
              Resume
            </Typography>
            {application.resumeUrl ? (
              <Button
                fullWidth
                variant="outlined"
                startIcon={<DownloadIcon />}
                href={application.resumeUrl}
                target="_blank"
                sx={{ mt: 1 }}
              >
                Download Resume
              </Button>
            ) : (
              <Typography variant="body2" color="text.secondary">
                No resume uploaded
              </Typography>
            )}
          </Paper>
        </Grid>

        {/* Right Column - Application Details */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Academic Information
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Department
                </Typography>
                <Typography variant="body1">
                  {studentProfile?.academicInfo?.department}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Batch
                </Typography>
                <Typography variant="body1">
                  {studentProfile?.academicInfo?.batch}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  CGPA
                </Typography>
                <Typography 
                  variant="body1"
                  color={
                    studentProfile?.academicInfo?.cgpa >= 8.5 ? 'success.main' :
                    studentProfile?.academicInfo?.cgpa >= 7 ? 'info.main' :
                    studentProfile?.academicInfo?.cgpa >= 6 ? 'warning.main' : 'error.main'
                  }
                  fontWeight="bold"
                >
                  {studentProfile?.academicInfo?.cgpa}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Backlogs
                </Typography>
                <Typography 
                  variant="body1"
                  color={studentProfile?.academicInfo?.backlogs === 0 ? 'success.main' : 'error.main'}
                >
                  {studentProfile?.academicInfo?.backlogs || 0}
                </Typography>
              </Grid>
            </Grid>
          </Paper>

          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Skills & Technologies
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {studentProfile?.skills?.length > 0 ? (
                studentProfile.skills.map((skill, index) => (
                  <Chip
                    key={index}
                    label={skill.name || skill}
                    color="primary"
                    variant="outlined"
                  />
                ))
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No skills added
                </Typography>
              )}
            </Box>
          </Paper>

          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Projects
            </Typography>
            {studentProfile?.projects?.length > 0 ? (
              studentProfile.projects.map((project, index) => (
                <Card key={index} variant="outlined" sx={{ mb: 2 }}>
                  <CardContent>
                    <Typography variant="subtitle1" fontWeight="bold">
                      {project.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" paragraph>
                      {project.description}
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {project.technologies?.map((tech, i) => (
                        <Chip key={i} label={tech} size="small" variant="outlined" />
                      ))}
                    </Box>
                    {project.githubUrl && (
                      <Button
                        size="small"
                        href={project.githubUrl}
                        target="_blank"
                        sx={{ mt: 1 }}
                      >
                        View on GitHub
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ))
            ) : (
              <Typography variant="body2" color="text.secondary">
                No projects added
              </Typography>
            )}
          </Paper>

          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Certifications
            </Typography>
            {studentProfile?.certifications?.length > 0 ? (
              <List>
                {studentProfile.certifications.map((cert, index) => (
                  <ListItem key={index}>
                    <ListItemIcon>
                      <DescriptionIcon />
                    </ListItemIcon>
                    <ListItemText
                      primary={cert.name}
                      secondary={`Issued by ${cert.issuer} • ${cert.issuedDate ? format(new Date(cert.issuedDate), 'MMM yyyy') : ''}`}
                    />
                    {cert.credentialUrl && (
                      <Button
                        size="small"
                        href={cert.credentialUrl}
                        target="_blank"
                      >
                        View
                      </Button>
                    )}
                  </ListItem>
                ))}
              </List>
            ) : (
              <Typography variant="body2" color="text.secondary">
                No certifications added
              </Typography>
            )}
          </Paper>

          {/* Application Timeline */}
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Application Timeline
            </Typography>
            <List>
              <ListItem>
                <ListItemIcon>
                  <CalendarToday color="primary" />
                </ListItemIcon>
                <ListItemText
                  primary="Applied"
                  secondary={format(new Date(application.appliedAt), 'PPP p')}
                />
              </ListItem>
              {application.statusUpdatedAt && (
                <ListItem>
                  <ListItemIcon>
                    <TrendingUpIcon color="success" />
                  </ListItemIcon>
                  <ListItemText
                    primary={`Status updated to ${application.status}`}
                    secondary={format(new Date(application.statusUpdatedAt), 'PPP p')}
                  />
                </ListItem>
              )}
              {application.interviewSchedule && (
                <ListItem>
                  <ListItemIcon>
                    <ScheduleIcon color="secondary" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Interview Scheduled"
                    secondary={`${format(new Date(application.interviewSchedule.date), 'PPP')} at ${application.interviewSchedule.time} (${application.interviewSchedule.mode})`}
                  />
                </ListItem>
              )}
            </List>
          </Paper>

          {/* Actions */}
          <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
            <Button
              variant="contained"
              color="primary"
              startIcon={<TrendingUpIcon />}
              onClick={() => setStatusDialog(true)}
            >
              Update Status
            </Button>
            <Button
              variant="outlined"
              color="success"
              startIcon={<ScheduleIcon />}
              onClick={() => setInterviewDialog(true)}
              disabled={application.status === 'Rejected' || application.status === 'Hired'}
            >
              Schedule Interview
            </Button>
            <Button
              variant="outlined"
              startIcon={<CheckCircleIcon />}
              onClick={() => setFeedbackDialog(true)}
              disabled={!['Shortlisted', 'Hired', 'Rejected'].includes(application.status)}
            >
              Add Feedback
            </Button>
          </Box>
        </Grid>
      </Grid>

      {/* Status Update Dialog */}
      <Dialog open={statusDialog} onClose={() => setStatusDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Update Application Status</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <FormControl fullWidth>
              <InputLabel>Status</InputLabel>
              <Select
                value={newStatus}
                label="Status"
                onChange={(e) => setNewStatus(e.target.value)}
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
              label="Notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              sx={{ mt: 2 }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStatusDialog(false)}>Cancel</Button>
          <Button onClick={handleStatusUpdate} variant="contained">
            Update
          </Button>
        </DialogActions>
      </Dialog>

      {/* Interview Schedule Dialog */}
      <Dialog open={interviewDialog} onClose={() => setInterviewDialog(false)} maxWidth="sm" fullWidth>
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
                  />
                </Grid>
              ) : (
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Venue"
                    value={interviewData.venue}
                    onChange={(e) => setInterviewData({ ...interviewData, venue: e.target.value })}
                  />
                </Grid>
              )}
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setInterviewDialog(false)}>Cancel</Button>
          <Button onClick={handleScheduleInterview} variant="contained" color="primary">
            Schedule
          </Button>
        </DialogActions>
      </Dialog>

      {/* Feedback Dialog */}
      <Dialog open={feedbackDialog} onClose={() => setFeedbackDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Feedback</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Rating
            </Typography>
            <Rating
              value={feedback.rating}
              onChange={(e, newValue) => setFeedback({ ...feedback, rating: newValue })}
              size="large"
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              multiline
              rows={4}
              label="Comments"
              value={feedback.comments}
              onChange={(e) => setFeedback({ ...feedback, comments: e.target.value })}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setFeedbackDialog(false)}>Cancel</Button>
          <Button onClick={handleAddFeedback} variant="contained">
            Submit Feedback
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ApplicationDetail;