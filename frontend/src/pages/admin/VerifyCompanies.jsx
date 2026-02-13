import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  IconButton,
  Tooltip,
  Alert,
  Stepper,
  Step,
  StepLabel,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Rating,
} from '@mui/material';
import {
  Business as BusinessIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Pending as PendingIcon,
  Verified as VerifiedIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Language as LanguageIcon,
  Person as PersonIcon,
  Description as DescriptionIcon,
  History as HistoryIcon,
  ThumbUp as ThumbUpIcon,
  ThumbDown as ThumbDownIcon,
} from '@mui/icons-material';
import { formatDistance } from 'date-fns';

const VerifyCompanies = () => {
  const [loading, setLoading] = useState(true);
  const [pendingCompanies, setPendingCompanies] = useState([]);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [verifyDialog, setVerifyDialog] = useState({ open: false, company: null, action: null });
  const [verificationNotes, setVerificationNotes] = useState('');
  const [activeStep, setActiveStep] = useState(0);
  const [verificationHistory, setVerificationHistory] = useState([]);

  useEffect(() => {
    fetchPendingCompanies();
  }, []);

  const fetchPendingCompanies = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getPendingCompanies();
      setPendingCompanies(response.data.data);
    } catch (error) {
      console.error('Failed to fetch pending companies:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCompany = async (companyId, isVerified) => {
    try {
      await adminAPI.verifyCompany(companyId, isVerified, verificationNotes);
      
      // Remove from pending list
      setPendingCompanies(pendingCompanies.filter(c => c._id !== companyId));
      setVerifyDialog({ open: false, company: null, action: null });
      setVerificationNotes('');
      
      // Add to history
      setVerificationHistory([
        {
          company: selectedCompany,
          action: isVerified ? 'Verified' : 'Rejected',
          notes: verificationNotes,
          date: new Date(),
        },
        ...verificationHistory,
      ]);
    } catch (error) {
      console.error('Failed to verify company:', error);
    }
  };

  const steps = [
    'Company Information',
    'Contact Details',
    'Documents & Verification',
  ];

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
          Verify Companies
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Review and verify company registrations
        </Typography>
      </Box>

      {/* Stats */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, textAlign: 'center', bgcolor: 'warning.light', color: 'white' }}>
            <PendingIcon sx={{ fontSize: 48, mb: 1 }} />
            <Typography variant="h4">{pendingCompanies.length}</Typography>
            <Typography variant="body2">Pending Verification</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, textAlign: 'center', bgcolor: 'success.light', color: 'white' }}>
            <VerifiedIcon sx={{ fontSize: 48, mb: 1 }} />
            <Typography variant="h4">0</Typography>
            <Typography variant="body2">Verified Today</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, textAlign: 'center', bgcolor: 'info.light', color: 'white' }}>
            <BusinessIcon sx={{ fontSize: 48, mb: 1 }} />
            <Typography variant="h4">0</Typography>
            <Typography variant="body2">Total Verified</Typography>
          </Paper>
        </Grid>
      </Grid>

      {pendingCompanies.length === 0 ? (
        <Paper sx={{ p: 5, textAlign: 'center' }}>
          <CheckCircleIcon sx={{ fontSize: 60, color: 'success.main', mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            No Pending Verifications
          </Typography>
          <Typography variant="body2" color="text.secondary">
            All companies have been verified. Check back later.
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {pendingCompanies.map((company) => (
            <Grid item xs={12} key={company._id}>
              <Card>
                <CardContent>
                  <Grid container spacing={3}>
                    {/* Company Logo and Basic Info */}
                    <Grid item xs={12} md={3}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Avatar
                          src={company.companyInfo?.logoUrl}
                          sx={{ width: 80, height: 80, mr: 2 }}
                        >
                          <BusinessIcon />
                        </Avatar>
                        <Box>
                          <Typography variant="h6" gutterBottom>
                            {company.companyInfo?.name}
                          </Typography>
                          <Chip
                            label={company.companyInfo?.industry}
                            size="small"
                            color="primary"
                            variant="outlined"
                          />
                          <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 1 }}>
                            Registered {formatDistance(new Date(company.createdAt), new Date(), { addSuffix: true })}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>

                    {/* Company Details */}
                    <Grid item xs={12} md={5}>
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        Company Details
                      </Typography>
                      <Grid container spacing={1}>
                        <Grid item xs={6}>
                          <Typography variant="body2">
                            <strong>Size:</strong> {company.companyInfo?.size}
                          </Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="body2">
                            <strong>Founded:</strong> {company.companyInfo?.foundedYear || 'N/A'}
                          </Typography>
                        </Grid>
                        <Grid item xs={12}>
                          <Typography variant="body2">
                            <strong>Headquarters:</strong> {company.companyInfo?.headquarters || 'N/A'}
                          </Typography>
                        </Grid>
                        <Grid item xs={12}>
                          <Typography variant="body2" noWrap>
                            <strong>Website:</strong>{' '}
                            <a href={company.companyInfo?.website} target="_blank" rel="noopener noreferrer">
                              {company.companyInfo?.website}
                            </a>
                          </Typography>
                        </Grid>
                      </Grid>
                    </Grid>

                    {/* Contact Information */}
                    <Grid item xs={12} md={4}>
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        Contact Person
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <PersonIcon sx={{ fontSize: 16, mr: 1, color: 'text.secondary' }} />
                        <Typography variant="body2">
                          {company.contactPerson?.name}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <EmailIcon sx={{ fontSize: 16, mr: 1, color: 'text.secondary' }} />
                        <Typography variant="body2">
                          {company.contactPerson?.email}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <PhoneIcon sx={{ fontSize: 16, mr: 1, color: 'text.secondary' }} />
                        <Typography variant="body2">
                          {company.contactPerson?.phone || 'N/A'}
                        </Typography>
                      </Box>
                      <Typography variant="caption" color="text.secondary" display="block">
                        Designation: {company.contactPerson?.designation}
                      </Typography>
                    </Grid>
                  </Grid>

                  {/* Company Description */}
                  <Box sx={{ mt: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Company Description
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {company.companyInfo?.description}
                    </Typography>
                  </Box>
                </CardContent>
                <CardActions sx={{ justifyContent: 'flex-end', p: 2, bgcolor: 'action.hover' }}>
                  <Button
                    variant="outlined"
                    color="error"
                    startIcon={<CancelIcon />}
                    onClick={() => setVerifyDialog({ 
                      open: true, 
                      company, 
                      action: 'reject' 
                    })}
                  >
                    Reject
                  </Button>
                  <Button
                    variant="contained"
                    color="success"
                    startIcon={<CheckCircleIcon />}
                    onClick={() => setVerifyDialog({ 
                      open: true, 
                      company, 
                      action: 'verify' 
                    })}
                  >
                    Verify Company
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Verification Dialog */}
      <Dialog
        open={verifyDialog.open}
        onClose={() => setVerifyDialog({ open: false, company: null, action: null })}
        maxWidth="md"
        fullWidth
      >
        {verifyDialog.company && (
          <>
            <DialogTitle>
              {verifyDialog.action === 'verify' ? 'Verify Company' : 'Reject Company'}
            </DialogTitle>
            <DialogContent dividers>
              <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
                {steps.map((label) => (
                  <Step key={label}>
                    <StepLabel>{label}</StepLabel>
                  </Step>
                ))}
              </Stepper>

              {activeStep === 0 && (
                <Box>
                  <Typography variant="subtitle1" gutterBottom>
                    Company Information
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="subtitle2" color="text.secondary">
                        Company Name
                      </Typography>
                      <Typography variant="body1">
                        {verifyDialog.company.companyInfo?.name}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="subtitle2" color="text.secondary">
                        Industry
                      </Typography>
                      <Typography variant="body1">
                        {verifyDialog.company.companyInfo?.industry}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="subtitle2" color="text.secondary">
                        Company Size
                      </Typography>
                      <Typography variant="body1">
                        {verifyDialog.company.companyInfo?.size}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="subtitle2" color="text.secondary">
                        Founded Year
                      </Typography>
                      <Typography variant="body1">
                        {verifyDialog.company.companyInfo?.foundedYear || 'N/A'}
                      </Typography>
                    </Grid>
                    <Grid item xs={12}>
                      <Typography variant="subtitle2" color="text.secondary">
                        Description
                      </Typography>
                      <Typography variant="body2">
                        {verifyDialog.company.companyInfo?.description}
                      </Typography>
                    </Grid>
                  </Grid>
                </Box>
              )}

              {activeStep === 1 && (
                <Box>
                  <Typography variant="subtitle1" gutterBottom>
                    Contact Information
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="subtitle2" color="text.secondary">
                        Contact Person
                      </Typography>
                      <Typography variant="body1">
                        {verifyDialog.company.contactPerson?.name}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="subtitle2" color="text.secondary">
                        Designation
                      </Typography>
                      <Typography variant="body1">
                        {verifyDialog.company.contactPerson?.designation}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="subtitle2" color="text.secondary">
                        Email
                      </Typography>
                      <Typography variant="body1">
                        {verifyDialog.company.contactPerson?.email}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="subtitle2" color="text.secondary">
                        Phone
                      </Typography>
                      <Typography variant="body1">
                        {verifyDialog.company.contactPerson?.phone || 'N/A'}
                      </Typography>
                    </Grid>
                  </Grid>
                </Box>
              )}

              {activeStep === 2 && (
                <Box>
                  <Typography variant="subtitle1" gutterBottom>
                    Verification Notes
                  </Typography>
                  <TextField
                    fullWidth
                    multiline
                    rows={4}
                    label="Add verification notes (optional)"
                    value={verificationNotes}
                    onChange={(e) => setVerificationNotes(e.target.value)}
                    placeholder="Add any comments or feedback about this verification..."
                  />
                  
                  <Box sx={{ mt: 3 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Verification Checklist
                    </Typography>
                    <List>
                      <ListItem>
                        <ListItemIcon>
                          <CheckCircleIcon color="success" />
                        </ListItemIcon>
                        <ListItemText 
                          primary="Company information is complete and accurate"
                          secondary="Verified company name, industry, and size"
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemIcon>
                          <CheckCircleIcon color="success" />
                        </ListItemIcon>
                        <ListItemText 
                          primary="Contact information is valid"
                          secondary="Contact person details are provided"
                        />
                      </ListItem>
                      <ListItem>
                        <ListItemIcon>
                          <CheckCircleIcon color="success" />
                        </ListItemIcon>
                        <ListItemText 
                          primary="Website is accessible"
                          secondary="Company website is functional"
                        />
                      </ListItem>
                    </List>
                  </Box>
                </Box>
              )}
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setVerifyDialog({ open: false, company: null, action: null })}>
                Cancel
              </Button>
              {activeStep > 0 && (
                <Button onClick={() => setActiveStep(activeStep - 1)}>
                  Back
                </Button>
              )}
              {activeStep < steps.length - 1 ? (
                <Button 
                  variant="contained" 
                  onClick={() => setActiveStep(activeStep + 1)}
                >
                  Next
                </Button>
              ) : (
                <Button
                  variant="contained"
                  color={verifyDialog.action === 'verify' ? 'success' : 'error'}
                  onClick={() => handleVerifyCompany(
                    verifyDialog.company._id,
                    verifyDialog.action === 'verify'
                  )}
                >
                  {verifyDialog.action === 'verify' ? 'Verify Company' : 'Reject Company'}
                </Button>
              )}
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Verification History */}
      {verificationHistory.length > 0 && (
        <Box sx={{ mt: 4 }}>
          <Typography variant="h6" gutterBottom>
            Recent Verifications
          </Typography>
          <Paper>
            <List>
              {verificationHistory.map((item, index) => (
                <React.Fragment key={index}>
                  <ListItem>
                    <ListItemIcon>
                      {item.action === 'Verified' ? (
                        <CheckCircleIcon color="success" />
                      ) : (
                        <CancelIcon color="error" />
                      )}
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="subtitle2">
                            {item.company?.companyInfo?.name}
                          </Typography>
                          <Chip
                            label={item.action}
                            size="small"
                            color={item.action === 'Verified' ? 'success' : 'error'}
                          />
                        </Box>
                      }
                      secondary={
                        <>
                          <Typography variant="caption" display="block">
                            {item.notes || 'No notes provided'}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {formatDistance(new Date(item.date), new Date(), { addSuffix: true })}
                          </Typography>
                        </>
                      }
                    />
                  </ListItem>
                  {index < verificationHistory.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          </Paper>
        </Box>
      )}
    </Container>
  );
};

export default VerifyCompanies;