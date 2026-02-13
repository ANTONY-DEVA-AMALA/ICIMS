import React, { useState, useEffect } from 'react';
import { companyAPI } from '../../services/api';
import {
  Container,
  Paper,
  Typography,
  Box,
  TextField,
  Button,
  Grid,
  Avatar,
  Chip,
  IconButton,
  Divider,
  Alert,
  Snackbar,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  LinearProgress,
  InputAdornment,
} from '@mui/material';
import {
  Edit as EditIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  CloudUpload as CloudUploadIcon,
  Business as BusinessIcon,
  Language as LanguageIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  Person as PersonIcon,
  Work as WorkIcon,
} from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';
import { useFormik } from 'formik';
import * as Yup from 'yup';

const validationSchema = Yup.object({
  companyInfo: Yup.object({
    name: Yup.string().required('Company name is required'),
    description: Yup.string()
      .min(10, 'Description must be at least 10 characters')
      .required('Company description is required'),
    website: Yup.string().url('Must be a valid URL'),
    industry: Yup.string().required('Industry type is required'),
    size: Yup.string().required('Company size is required'),
    foundedYear: Yup.number()
      .min(1900, 'Invalid year')
      .max(new Date().getFullYear(), 'Year cannot be in future'),
    headquarters: Yup.string(),
  }),
  contactPerson: Yup.object({
    name: Yup.string().required('Contact person name is required'),
    designation: Yup.string().required('Designation is required'),
    email: Yup.string()
      .email('Invalid email address')
      .required('Contact email is required'),
    phone: Yup.string()
      .matches(/^[0-9]{10}$/, 'Phone number must be 10 digits'),
  }),
});

const CompanyProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await companyAPI.getProfile();
      setProfile(response.data.data);
    } catch (error) {
      console.error('Failed to fetch profile:', error);
      showSnackbar('Failed to load profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  const formik = useFormik({
    initialValues: {
      companyInfo: profile?.companyInfo || {
        name: '',
        description: '',
        website: '',
        logoUrl: '',
        industry: '',
        size: '',
        foundedYear: '',
        headquarters: '',
      },
      contactPerson: profile?.contactPerson || {
        name: '',
        designation: '',
        email: '',
        phone: '',
      },
    },
    validationSchema,
    enableReinitialize: true,
    onSubmit: async (values) => {
      try {
        await companyAPI.updateProfile(values);
        setProfile({ ...profile, ...values });
        setEditing(false);
        showSnackbar('Profile updated successfully', 'success');
      } catch (error) {
        showSnackbar('Failed to update profile', 'error');
      }
    },
  });

  const handleLogoUpload = async (file) => {
    try {
      await companyAPI.uploadLogo(file);
      showSnackbar('Logo uploaded successfully', 'success');
      fetchProfile();
    } catch (error) {
      showSnackbar('Failed to upload logo', 'error');
    }
  };

  const { getRootProps, getInputProps } = useDropzone({
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.svg'],
    },
    maxSize: 2 * 1024 * 1024,
    onDropAccepted: (files) => handleLogoUpload(files[0]),
  });

  const showSnackbar = (message, severity) => {
    setSnackbar({ open: true, message, severity });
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
      <Paper sx={{ p: 4 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <BusinessIcon sx={{ fontSize: 40, color: 'primary.main', mr: 2 }} />
            <Box>
              <Typography variant="h4" gutterBottom>
                Company Profile
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Manage your company information and contact details
              </Typography>
            </Box>
          </Box>
          <Box>
            {profile?.isVerified && (
              <Chip
                label="Verified Company"
                color="success"
                sx={{ mr: 2 }}
              />
            )}
            {!editing ? (
              <Button
                variant="contained"
                startIcon={<EditIcon />}
                onClick={() => setEditing(true)}
              >
                Edit Profile
              </Button>
            ) : (
              <Box>
                <Button
                  variant="outlined"
                  startIcon={<CancelIcon />}
                  onClick={() => {
                    setEditing(false);
                    formik.resetForm();
                  }}
                  sx={{ mr: 1 }}
                >
                  Cancel
                </Button>
                <Button
                  variant="contained"
                  startIcon={<SaveIcon />}
                  onClick={formik.handleSubmit}
                  disabled={formik.isSubmitting}
                >
                  Save Changes
                </Button>
              </Box>
            )}
          </Box>
        </Box>

        <Grid container spacing={4}>
          {/* Left Column - Logo & Verification */}
          <Grid item xs={12} md={4}>
            <Box sx={{ textAlign: 'center', mb: 3 }}>
              <Avatar
                src={profile?.companyInfo?.logoUrl}
                sx={{
                  width: 150,
                  height: 150,
                  mx: 'auto',
                  mb: 2,
                  bgcolor: 'primary.main',
                  border: '4px solid',
                  borderColor: 'primary.light',
                }}
              >
                <BusinessIcon sx={{ fontSize: 60 }} />
              </Avatar>
              
              {editing && (
                <Box
                  {...getRootProps()}
                  sx={{
                    border: '2px dashed',
                    borderColor: 'primary.main',
                    borderRadius: 2,
                    p: 2,
                    textAlign: 'center',
                    cursor: 'pointer',
                    bgcolor: 'action.hover',
                    mb: 2,
                  }}
                >
                  <input {...getInputProps()} />
                  <CloudUploadIcon sx={{ fontSize: 30, color: 'primary.main', mb: 1 }} />
                  <Typography variant="body2">
                    Upload new logo
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    PNG, JPG, SVG (Max 2MB)
                  </Typography>
                </Box>
              )}

              <Divider sx={{ my: 3 }} />

              <Box sx={{ textAlign: 'left' }}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Verification Status
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Chip
                    label={profile?.isVerified ? 'Verified' : 'Pending Verification'}
                    color={profile?.isVerified ? 'success' : 'warning'}
                    sx={{ mr: 1 }}
                  />
                  {profile?.verifiedAt && (
                    <Typography variant="caption" color="text.secondary">
                      Verified on {new Date(profile.verifiedAt).toLocaleDateString()}
                    </Typography>
                  )}
                </Box>

                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Member Since
                </Typography>
                <Typography variant="body2" sx={{ mb: 2 }}>
                  {new Date(profile?.user?.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </Typography>
              </Box>
            </Box>
          </Grid>

          {/* Right Column - Company Details */}
          <Grid item xs={12} md={8}>
            {/* Company Information */}
            <Paper variant="outlined" sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                <BusinessIcon sx={{ mr: 1 }} /> Company Information
              </Typography>
              
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Company Name"
                    name="companyInfo.name"
                    value={formik.values.companyInfo.name}
                    onChange={formik.handleChange}
                    disabled={!editing}
                    error={formik.touched.companyInfo?.name && Boolean(formik.errors.companyInfo?.name)}
                    helperText={formik.touched.companyInfo?.name && formik.errors.companyInfo?.name}
                  />
                </Grid>
                
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Company Description"
                    name="companyInfo.description"
                    multiline
                    rows={4}
                    value={formik.values.companyInfo.description}
                    onChange={formik.handleChange}
                    disabled={!editing}
                    error={formik.touched.companyInfo?.description && Boolean(formik.errors.companyInfo?.description)}
                    helperText={formik.touched.companyInfo?.description && formik.errors.companyInfo?.description}
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Website"
                    name="companyInfo.website"
                    value={formik.values.companyInfo.website}
                    onChange={formik.handleChange}
                    disabled={!editing}
                    error={formik.touched.companyInfo?.website && Boolean(formik.errors.companyInfo?.website)}
                    helperText={formik.touched.companyInfo?.website && formik.errors.companyInfo?.website}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <LanguageIcon />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth disabled={!editing}>
                    <InputLabel>Industry</InputLabel>
                    <Select
                      name="companyInfo.industry"
                      value={formik.values.companyInfo.industry}
                      onChange={formik.handleChange}
                      label="Industry"
                    >
                      <MenuItem value="IT Services">IT Services</MenuItem>
                      <MenuItem value="Software Product">Software Product</MenuItem>
                      <MenuItem value="Hardware & Networking">Hardware & Networking</MenuItem>
                      <MenuItem value="Finance">Finance</MenuItem>
                      <MenuItem value="Healthcare">Healthcare</MenuItem>
                      <MenuItem value="Education">Education</MenuItem>
                      <MenuItem value="Manufacturing">Manufacturing</MenuItem>
                      <MenuItem value="Retail">Retail</MenuItem>
                      <MenuItem value="Consulting">Consulting</MenuItem>
                      <MenuItem value="Other">Other</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth disabled={!editing}>
                    <InputLabel>Company Size</InputLabel>
                    <Select
                      name="companyInfo.size"
                      value={formik.values.companyInfo.size}
                      onChange={formik.handleChange}
                      label="Company Size"
                    >
                      <MenuItem value="Small (1-50)">Small (1-50 employees)</MenuItem>
                      <MenuItem value="Medium (51-200)">Medium (51-200 employees)</MenuItem>
                      <MenuItem value="Large (201-500)">Large (201-500 employees)</MenuItem>
                      <MenuItem value="Enterprise (500+)">Enterprise (500+ employees)</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Founded Year"
                    name="companyInfo.foundedYear"
                    type="number"
                    value={formik.values.companyInfo.foundedYear}
                    onChange={formik.handleChange}
                    disabled={!editing}
                  />
                </Grid>
                
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Headquarters"
                    name="companyInfo.headquarters"
                    value={formik.values.companyInfo.headquarters}
                    onChange={formik.handleChange}
                    disabled={!editing}
                  />
                </Grid>
              </Grid>
            </Paper>

            {/* Contact Person Information */}
            <Paper variant="outlined" sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                <PersonIcon sx={{ mr: 1 }} /> Contact Person
              </Typography>
              
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Full Name"
                    name="contactPerson.name"
                    value={formik.values.contactPerson.name}
                    onChange={formik.handleChange}
                    disabled={!editing}
                    error={formik.touched.contactPerson?.name && Boolean(formik.errors.contactPerson?.name)}
                    helperText={formik.touched.contactPerson?.name && formik.errors.contactPerson?.name}
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Designation"
                    name="contactPerson.designation"
                    value={formik.values.contactPerson.designation}
                    onChange={formik.handleChange}
                    disabled={!editing}
                    error={formik.touched.contactPerson?.designation && Boolean(formik.errors.contactPerson?.designation)}
                    helperText={formik.touched.contactPerson?.designation && formik.errors.contactPerson?.designation}
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Email Address"
                    name="contactPerson.email"
                    value={formik.values.contactPerson.email}
                    onChange={formik.handleChange}
                    disabled={!editing}
                    error={formik.touched.contactPerson?.email && Boolean(formik.errors.contactPerson?.email)}
                    helperText={formik.touched.contactPerson?.email && formik.errors.contactPerson?.email}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <EmailIcon />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Phone Number"
                    name="contactPerson.phone"
                    value={formik.values.contactPerson.phone}
                    onChange={formik.handleChange}
                    disabled={!editing}
                    error={formik.touched.contactPerson?.phone && Boolean(formik.errors.contactPerson?.phone)}
                    helperText={formik.touched.contactPerson?.phone && formik.errors.contactPerson?.phone}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <PhoneIcon />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
              </Grid>
            </Paper>
          </Grid>
        </Grid>
      </Paper>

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

export default CompanyProfile;