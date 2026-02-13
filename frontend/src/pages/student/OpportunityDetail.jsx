import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { opportunityAPI, studentAPI } from '../../services/api';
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
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Card,
  CardContent,
  Alert,
  Snackbar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  Tooltip,
  Rating,
} from '@mui/material';
import {
  Work as WorkIcon,
  Business as BusinessIcon,
  LocationOn,
  AttachMoney,
  CalendarToday,
  AccessTime,
  School as SchoolIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  ArrowBack as ArrowBackIcon,
  Share as ShareIcon,
  BookmarkBorder as BookmarkBorderIcon,
  Bookmark as BookmarkIcon,
  Description as DescriptionIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Language as LanguageIcon,
} from '@mui/icons-material';
import { format, formatDistance } from 'date-fns';

const OpportunityDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isStudent } = useAuth();
  const [loading, setLoading] = useState(true);
  const [opportunity, setOpportunity] = useState(null);
  const [applied, setApplied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [applicationDialog, setApplicationDialog] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [eligibilityStatus, setEligibilityStatus] = useState({ eligible: true, reasons: [] });
  const [studentProfile, setStudentProfile] = useState(null);

  useEffect(() => {
    fetchOpportunityDetails();
    if (isStudent && isAuthenticated) {
      fetchStudentProfile();
      checkApplicationStatus();
    }
  }, [id, isStudent, isAuthenticated]);

  const fetchOpportunityDetails = async () => {
    try {
      setLoading(true);
      const response = await opportunityAPI.getById(id);
      setOpportunity(response.data.data);
      checkEligibility(response.data.data);
    } catch (error) {
      console.error('Failed to fetch opportunity details:', error);
      setSnackbar({
        open: true,
        message: 'Failed to load opportunity details',
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchStudentProfile = async () => {
    try {
      const response = await studentAPI.getProfile();
      setStudentProfile(response.data.data);
    } catch (error) {
      console.error('Failed to fetch student profile:', error);
    }
  };

  const checkApplicationStatus = async () => {
    try {
      const response = await studentAPI.getApplications();
      const applied = response.data.data.some(app => app.opportunity._id === id);
      setApplied(applied);
    } catch (error) {
      console.error('Failed to check application status:', error);
    }
  };

  const checkEligibility = (opp) => {
    if (!studentProfile || !opp) return;

    const reasons = [];
    let eligible = true;

    // Check CGPA
    if (studentProfile.academicInfo?.cgpa < opp.eligibility?.minCGPA) {
      eligible = false;
      reasons.push(`CGPA requirement: ${opp.eligibility.minCGPA} (Your CGPA: ${studentProfile.academicInfo.cgpa})`);
    }

    // Check backlogs
    if (studentProfile.academicInfo?.backlogs > opp.eligibility?.maxBacklogs) {
      eligible = false;
      reasons.push(`Maximum backlogs allowed: ${opp.eligibility.maxBacklogs} (You have: ${studentProfile.academicInfo.backlogs})`);
    }

    // Check batch
    if (opp.eligibility?.allowedBatches?.length > 0) {
      if (!opp.eligibility.allowedBatches.includes(studentProfile.academicInfo?.batch)) {
        eligible = false;
        reasons.push(`Eligible batches: ${opp.eligibility.allowedBatches.join(', ')} (Your batch: ${studentProfile.academicInfo?.batch})`);
      }
    }

    // Check department
    if (opp.eligibility?.allowedDepartments?.length > 0) {
      if (!opp.eligibility.allowedDepartments.includes(studentProfile.academicInfo?.department)) {
        eligible = false;
        reasons.push(`Eligible departments: ${opp.eligibility.allowedDepartments.join(', ')} (Your department: ${studentProfile.academicInfo?.department})`);
      }
    }

    // Check resume
    if (!studentProfile.resumeUrl) {
      eligible = false;
      reasons.push('Please upload your resume before applying');
    }

    // Check profile completion
    if (!studentProfile.isProfileComplete) {
      eligible = false;
      reasons.push('Please complete your profile before applying');
    }

    setEligibilityStatus({ eligible, reasons });
  };

  const handleApply = async () => {
    try {
      await studentAPI.apply(id, coverLetter);
      setApplied(true);
      setApplicationDialog(false);
      setSnackbar({
        open: true,
        message: 'Application submitted successfully!',
        severity: 'success'
      });
    } catch (error) {
      console.error('Failed to apply:', error);
      setSnackbar({
        open: true,
        message: error.response?.data?.error || 'Failed to submit application',
        severity: 'error'
      });
    }
  };

  const handleSave = () => {
    setSaved(!saved);
    setSnackbar({
      open: true,
      message: saved ? 'Removed from saved jobs' : 'Saved to your jobs',
      severity: 'success'
    });
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setSnackbar({
      open: true,
      message: 'Link copied to clipboard!',
      severity: 'success'
    });
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'Full-time': return 'primary';
      case 'Internship': return 'secondary';
      case 'Part-time': return 'info';
      case 'Contract': return 'warning';
      default: return 'default';
    }
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <LinearProgress />
      </Container>
    );
  }

  if (!opportunity) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error">Opportunity not found</Alert>
      </Container>
    );
  }

  const isDeadlinePassed = new Date(opportunity.deadline) < new Date();
  const canApply = isAuthenticated && isStudent && !applied && !isDeadlinePassed && eligibilityStatus.eligible;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header with Navigation */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <IconButton onClick={() => navigate(-1)} sx={{ mr: 2 }}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h4" component="h1">
          Job Details
        </Typography>
      </Box>

      {/* Main Content */}
      <Grid container spacing={3}>
        {/* Left Column - Main Details */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, mb: 3 }}>
            {/* Company Header */}
            <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 3 }}>
              <Avatar
                src={opportunity.company?.companyInfo?.logoUrl}
                sx={{ width: 80, height: 80, mr: 3 }}
              >
                <BusinessIcon />
              </Avatar>
              <Box sx={{ flex: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Box>
                    <Typography variant="h5" gutterBottom fontWeight="bold">
                      {opportunity.title}
                    </Typography>
                    <Typography variant="h6" color="text.secondary" gutterBottom>
                      {opportunity.company?.companyInfo?.name}
                    </Typography>
                  </Box>
                  <Box>
                    {isAuthenticated && isStudent && (
                      <>
                        <Tooltip title={saved ? 'Remove from saved' : 'Save job'}>
                          <IconButton onClick={handleSave} color={saved ? 'primary' : 'default'}>
                            {saved ? <BookmarkIcon /> : <BookmarkBorderIcon />}
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Share">
                          <IconButton onClick={handleShare}>
                            <ShareIcon />
                          </IconButton>
                        </Tooltip>
                      </>
                    )}
                  </Box>
                </Box>
              </Box>
            </Box>

            {/* Job Tags */}
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
              <Chip
                label={opportunity.type}
                color={getTypeColor(opportunity.type)}
                size="small"
              />
              <Chip
                label={opportunity.workMode}
                variant="outlined"
                size="small"
              />
              <Chip
                icon={<LocationOn />}
                label={opportunity.location}
                variant="outlined"
                size="small"
              />
              {opportunity.salary?.isDisclosed && (
                <Chip
                  icon={<AttachMoney />}
                  label={`${opportunity.salary.min.toLocaleString()} - ${opportunity.salary.max.toLocaleString()} ${opportunity.salary.currency}`}
                  variant="outlined"
                  size="small"
                />
              )}
              <Chip
                icon={<CalendarToday />}
                label={`Deadline: ${format(new Date(opportunity.deadline), 'dd MMM yyyy')}`}
                size="small"
                color={isDeadlinePassed ? 'error' : 'default'}
              />
            </Box>

            <Divider sx={{ my: 3 }} />

            {/* Job Description */}
            <Typography variant="h6" gutterBottom>
              Job Description
            </Typography>
            <Typography variant="body1" paragraph sx={{ whiteSpace: 'pre-line' }}>
              {opportunity.description}
            </Typography>

            {/* Responsibilities */}
            {opportunity.responsibilities?.length > 0 && (
              <>
                <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
                  Key Responsibilities
                </Typography>
                <List>
                  {opportunity.responsibilities.map((resp, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        <CheckCircleIcon color="success" />
                      </ListItemIcon>
                      <ListItemText primary={resp} />
                    </ListItem>
                  ))}
                </List>
              </>
            )}

            {/* Requirements */}
            <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
              Requirements
            </Typography>
            <List>
              {opportunity.requirements?.map((req, index) => (
                <ListItem key={index}>
                  <ListItemIcon>
                    <CheckCircleIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText primary={req} />
                </ListItem>
              ))}
            </List>

            {/* Required Skills */}
            <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
              Required Skills
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {opportunity.skillsRequired?.map((skill, index) => (
                <Chip
                  key={index}
                  label={skill}
                  color="primary"
                  variant="outlined"
                />
              ))}
            </Box>
          </Paper>

          {/* Company Information */}
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              About {opportunity.company?.companyInfo?.name}
            </Typography>
            <Typography variant="body1" paragraph>
              {opportunity.company?.companyInfo?.description}
            </Typography>
            
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Industry
                </Typography>
                <Typography variant="body2">{opportunity.company?.companyInfo?.industry}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Company Size
                </Typography>
                <Typography variant="body2">{opportunity.company?.companyInfo?.size}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Founded
                </Typography>
                <Typography variant="body2">{opportunity.company?.companyInfo?.foundedYear || 'N/A'}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Headquarters
                </Typography>
                <Typography variant="body2">{opportunity.company?.companyInfo?.headquarters || 'N/A'}</Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2" color="text.secondary">
                  Website
                </Typography>
                <Typography 
                  variant="body2" 
                  component="a" 
                  href={opportunity.company?.companyInfo?.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{ color: 'primary.main', textDecoration: 'none' }}
                >
                  {opportunity.company?.companyInfo?.website}
                </Typography>
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        {/* Right Column - Sidebar */}
        <Grid item xs={12} md={4}>
          {/* Application Card */}
          <Paper sx={{ p: 3, mb: 3, position: 'sticky', top: 20 }}>
            <Typography variant="h6" gutterBottom>
              Application Details
            </Typography>
            
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Openings
              </Typography>
              <Typography variant="body1">
                {opportunity.openings} position{opportunity.openings > 1 ? 's' : ''}
              </Typography>
            </Box>

            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Applications Received
              </Typography>
              <Typography variant="body1">
                {opportunity.applicationCount || 0}
              </Typography>
            </Box>

            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Posted On
              </Typography>
              <Typography variant="body2">
                {format(new Date(opportunity.createdAt), 'PPP')}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {formatDistance(new Date(opportunity.createdAt), new Date(), { addSuffix: true })}
              </Typography>
            </Box>

            <Divider sx={{ my: 2 }} />

            {/* Eligibility Criteria */}
            <Typography variant="subtitle1" gutterBottom fontWeight="bold">
              Eligibility Criteria
            </Typography>
            
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" gutterBottom>
                <strong>Minimum CGPA:</strong> {opportunity.eligibility?.minCGPA}
              </Typography>
              <Typography variant="body2" gutterBottom>
                <strong>Maximum Backlogs:</strong> {opportunity.eligibility?.maxBacklogs}
              </Typography>
              {opportunity.eligibility?.allowedBatches?.length > 0 && (
                <Typography variant="body2" gutterBottom>
                  <strong>Eligible Batches:</strong> {opportunity.eligibility.allowedBatches.join(', ')}
                </Typography>
              )}
              {opportunity.eligibility?.allowedDepartments?.length > 0 && (
                <Typography variant="body2" gutterBottom>
                  <strong>Eligible Departments:</strong> {opportunity.eligibility.allowedDepartments.join(', ')}
                </Typography>
              )}
            </Box>

            {/* Application Status */}
            {!isAuthenticated ? (
              <Alert severity="info" sx={{ mb: 2 }}>
                Please <Button color="inherit" onClick={() => navigate('/login')}>login</Button> to apply
              </Alert>
            ) : !isStudent ? (
              <Alert severity="warning" sx={{ mb: 2 }}>
                Only students can apply for this position
              </Alert>
            ) : applied ? (
              <Alert severity="success" sx={{ mb: 2 }}>
                You have already applied for this position
              </Alert>
            ) : isDeadlinePassed ? (
              <Alert severity="error" sx={{ mb: 2 }}>
                Application deadline has passed
              </Alert>
            ) : !eligibilityStatus.eligible ? (
              <Alert severity="error" sx={{ mb: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                  You are not eligible for this position
                </Typography>
                <ul style={{ margin: 0, paddingLeft: 20 }}>
                  {eligibilityStatus.reasons.map((reason, index) => (
                    <li key={index}>
                      <Typography variant="caption">{reason}</Typography>
                    </li>
                  ))}
                </ul>
              </Alert>
            ) : (
              <Button
                fullWidth
                variant="contained"
                size="large"
                onClick={() => setApplicationDialog(true)}
                sx={{ py: 1.5 }}
              >
                Apply Now
              </Button>
            )}

            {isStudent && !applied && !isDeadlinePassed && studentProfile && !studentProfile.resumeUrl && (
              <Button
                fullWidth
                variant="outlined"
                sx={{ mt: 2 }}
                onClick={() => navigate('/student/profile')}
              >
                Upload Resume
              </Button>
            )}
          </Paper>

          {/* Contact Information */}
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Contact Information
            </Typography>
            
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <PersonIcon sx={{ mr: 1, color: 'text.secondary' }} />
              <Box>
                <Typography variant="body2">
                  {opportunity.company?.contactPerson?.name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {opportunity.company?.contactPerson?.designation}
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <EmailIcon sx={{ mr: 1, color: 'text.secondary' }} />
              <Typography variant="body2">
                {opportunity.company?.contactPerson?.email}
              </Typography>
            </Box>

            {opportunity.company?.contactPerson?.phone && (
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <PhoneIcon sx={{ mr: 1, color: 'text.secondary' }} />
                <Typography variant="body2">
                  {opportunity.company?.contactPerson?.phone}
                </Typography>
              </Box>
            )}

            {opportunity.company?.socialLinks && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Social Links
                </Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  {opportunity.company.socialLinks?.linkedin && (
                    <IconButton size="small" href={opportunity.company.socialLinks.linkedin} target="_blank">
                      <BusinessIcon />
                    </IconButton>
                  )}
                  {opportunity.company.socialLinks?.website && (
                    <IconButton size="small" href={opportunity.company.socialLinks.website} target="_blank">
                      <LanguageIcon />
                    </IconButton>
                  )}
                </Box>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Application Dialog */}
      <Dialog
        open={applicationDialog}
        onClose={() => setApplicationDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <WorkIcon sx={{ mr: 1, color: 'primary.main' }} />
            <Typography variant="h6">Apply for {opportunity.title}</Typography>
          </Box>
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Alert severity="info" sx={{ mb: 2 }}>
                You are applying with your current profile. Make sure your information is up to date.
              </Alert>
            </Grid>

            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom>
                Resume
              </Typography>
              <Paper variant="outlined" sx={{ p: 2, bgcolor: 'action.hover' }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <DescriptionIcon sx={{ mr: 1, color: 'primary.main' }} />
                  <Typography variant="body2">
                    {studentProfile?.resumeUrl ? 'Resume uploaded' : 'No resume uploaded'}
                  </Typography>
                  <Button
                    size="small"
                    sx={{ ml: 'auto' }}
                    onClick={() => navigate('/student/profile')}
                  >
                    Update
                  </Button>
                </Box>
              </Paper>
            </Grid>

            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom>
                Cover Letter (Optional)
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={4}
                placeholder="Write a brief note to the employer..."
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
              />
            </Grid>

            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom>
                Your Profile Summary
              </Typography>
              <Paper variant="outlined" sx={{ p: 2 }}>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">
                      CGPA
                    </Typography>
                    <Typography variant="body2">
                      {studentProfile?.academicInfo?.cgpa}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">
                      Backlogs
                    </Typography>
                    <Typography variant="body2">
                      {studentProfile?.academicInfo?.backlogs || 0}
                    </Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="caption" color="text.secondary">
                      Skills
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.5 }}>
                      {studentProfile?.skills?.slice(0, 5).map((skill, idx) => (
                        <Chip key={idx} label={skill.name || skill} size="small" />
                      ))}
                    </Box>
                  </Grid>
                </Grid>
              </Paper>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setApplicationDialog(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleApply}
            disabled={!studentProfile?.resumeUrl}
          >
            Submit Application
          </Button>
        </DialogActions>
      </Dialog>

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

export default OpportunityDetail;