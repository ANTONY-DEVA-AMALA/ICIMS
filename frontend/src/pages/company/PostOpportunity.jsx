import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { companyAPI } from '../../services/api';
import {
  Container,
  Paper,
  Typography,
  Box,
  TextField,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Divider,
  Alert,
  Snackbar,
  FormHelperText,
  InputAdornment,
  Stepper,
  Step,
  StepLabel,
  Card,
  CardContent,
  IconButton,
} from '@mui/material';
import {
  Work as WorkIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  AttachMoney,
  LocationOn,
  CalendarToday,
  BusinessCenter,
  School,
} from '@mui/icons-material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

const steps = ['Basic Information', 'Requirements & Eligibility', 'Review & Post'];

const validationSchema = Yup.object({
  title: Yup.string().required('Job title is required').max(100, 'Title too long'),
  type: Yup.string().required('Job type is required'),
  description: Yup.string()
    .required('Job description is required')
    .min(50, 'Description must be at least 50 characters'),
  location: Yup.string().required('Location is required'),
  workMode: Yup.string().required('Work mode is required'),
  openings: Yup.number()
    .required('Number of openings is required')
    .min(1, 'At least 1 opening required')
    .max(100, 'Cannot exceed 100 openings'),
  deadline: Yup.date()
    .required('Application deadline is required')
    .min(new Date(), 'Deadline must be in the future'),
  requirements: Yup.array().min(1, 'At least one requirement is required'),
  skillsRequired: Yup.array().min(1, 'At least one skill is required'),
  eligibility: Yup.object({
    minCGPA: Yup.number()
      .min(0, 'CGPA must be between 0 and 10')
      .max(10, 'CGPA must be between 0 and 10')
      .required('Minimum CGPA is required'),
    maxBacklogs: Yup.number()
      .min(0, 'Backlogs cannot be negative')
      .required('Maximum backlogs is required'),
  }),
});

const PostOpportunity = () => {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [newRequirement, setNewRequirement] = useState('');
  const [newSkill, setNewSkill] = useState('');
  const [newResponsibility, setNewResponsibility] = useState('');

  const formik = useFormik({
    initialValues: {
      title: '',
      type: '',
      description: '',
      location: '',
      workMode: 'On-site',
      openings: 1,
      deadline: null,
      requirements: [],
      responsibilities: [],
      skillsRequired: [],
      salary: {
        min: '',
        max: '',
        currency: 'INR',
        isDisclosed: true,
      },
      stipend: {
        min: '',
        max: '',
        currency: 'INR',
      },
      duration: '',
      eligibility: {
        minCGPA: 6.0,
        maxBacklogs: 0,
        allowedBatches: [],
        allowedDepartments: [],
      },
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        // Format data for API
        const opportunityData = {
          ...values,
          ...(values.type === 'Internship' ? { stipend: values.stipend } : { salary: values.salary }),
        };
        
        await companyAPI.createOpportunity(opportunityData);
        showSnackbar('Opportunity posted successfully!', 'success');
        setTimeout(() => navigate('/company/manage-opportunities'), 2000);
      } catch (error) {
        showSnackbar(error.response?.data?.error || 'Failed to post opportunity', 'error');
      }
    },
  });

  const showSnackbar = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  const handleNext = () => {
    if (activeStep === 0) {
      // Validate first step fields
      const errors = {};
      if (!formik.values.title) errors.title = 'Required';
      if (!formik.values.type) errors.type = 'Required';
      if (!formik.values.description) errors.description = 'Required';
      if (!formik.values.location) errors.location = 'Required';
      if (!formik.values.workMode) errors.workMode = 'Required';
      if (!formik.values.openings) errors.openings = 'Required';
      if (!formik.values.deadline) errors.deadline = 'Required';
      
      if (Object.keys(errors).length > 0) {
        formik.setErrors(errors);
        return;
      }
    }
    
    if (activeStep === 1) {
      // Validate second step fields
      if (formik.values.requirements.length === 0) {
        showSnackbar('Please add at least one requirement', 'error');
        return;
      }
      if (formik.values.skillsRequired.length === 0) {
        showSnackbar('Please add at least one required skill', 'error');
        return;
      }
    }
    
    setActiveStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const addRequirement = () => {
    if (newRequirement.trim()) {
      formik.setFieldValue('requirements', [...formik.values.requirements, newRequirement.trim()]);
      setNewRequirement('');
    }
  };

  const removeRequirement = (index) => {
    const requirements = formik.values.requirements.filter((_, i) => i !== index);
    formik.setFieldValue('requirements', requirements);
  };

  const addSkill = () => {
    if (newSkill.trim()) {
      formik.setFieldValue('skillsRequired', [...formik.values.skillsRequired, newSkill.trim()]);
      setNewSkill('');
    }
  };

  const removeSkill = (index) => {
    const skills = formik.values.skillsRequired.filter((_, i) => i !== index);
    formik.setFieldValue('skillsRequired', skills);
  };

  const addResponsibility = () => {
    if (newResponsibility.trim()) {
      formik.setFieldValue('responsibilities', [...formik.values.responsibilities, newResponsibility.trim()]);
      setNewResponsibility('');
    }
  };

  const removeResponsibility = (index) => {
    const responsibilities = formik.values.responsibilities.filter((_, i) => i !== index);
    formik.setFieldValue('responsibilities', responsibilities);
  };

  const getStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle1" gutterBottom fontWeight="bold">
              Job Details
            </Typography>
            
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Job Title"
                  name="title"
                  value={formik.values.title}
                  onChange={formik.handleChange}
                  error={formik.touched.title && Boolean(formik.errors.title)}
                  helperText={formik.touched.title && formik.errors.title}
                  placeholder="e.g., Senior Software Engineer"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth error={formik.touched.type && Boolean(formik.errors.type)}>
                  <InputLabel>Job Type</InputLabel>
                  <Select
                    name="type"
                    value={formik.values.type}
                    onChange={formik.handleChange}
                    label="Job Type"
                  >
                    <MenuItem value="Full-time">Full-time</MenuItem>
                    <MenuItem value="Internship">Internship</MenuItem>
                    <MenuItem value="Part-time">Part-time</MenuItem>
                    <MenuItem value="Contract">Contract</MenuItem>
                  </Select>
                  {formik.touched.type && formik.errors.type && (
                    <FormHelperText>{formik.errors.type}</FormHelperText>
                  )}
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Work Mode</InputLabel>
                  <Select
                    name="workMode"
                    value={formik.values.workMode}
                    onChange={formik.handleChange}
                    label="Work Mode"
                  >
                    <MenuItem value="On-site">On-site</MenuItem>
                    <MenuItem value="Remote">Remote</MenuItem>
                    <MenuItem value="Hybrid">Hybrid</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  label="Job Description"
                  name="description"
                  value={formik.values.description}
                  onChange={formik.handleChange}
                  error={formik.touched.description && Boolean(formik.errors.description)}
                  helperText={formik.touched.description && formik.errors.description}
                  placeholder="Describe the role, responsibilities, and what makes this opportunity great..."
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Location"
                  name="location"
                  value={formik.values.location}
                  onChange={formik.handleChange}
                  error={formik.touched.location && Boolean(formik.errors.location)}
                  helperText={formik.touched.location && formik.errors.location}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LocationOn />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="Number of Openings"
                  name="openings"
                  value={formik.values.openings}
                  onChange={formik.handleChange}
                  error={formik.touched.openings && Boolean(formik.errors.openings)}
                  helperText={formik.touched.openings && formik.errors.openings}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <BusinessCenter />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>

              <Grid item xs={12}>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                  <DatePicker
                    label="Application Deadline"
                    value={formik.values.deadline}
                    onChange={(date) => formik.setFieldValue('deadline', date)}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        fullWidth
                        error={formik.touched.deadline && Boolean(formik.errors.deadline)}
                        helperText={formik.touched.deadline && formik.errors.deadline}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <CalendarToday />
                            </InputAdornment>
                          ),
                        }}
                      />
                    )}
                    minDate={new Date()}
                  />
                </LocalizationProvider>
              </Grid>

              <Grid item xs={12}>
                <Divider sx={{ my: 2 }} />
                <Typography variant="subtitle1" gutterBottom fontWeight="bold">
                  Compensation
                </Typography>
              </Grid>

              {formik.values.type === 'Internship' ? (
                <>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      type="number"
                      label="Minimum Stipend"
                      name="stipend.min"
                      value={formik.values.stipend.min}
                      onChange={formik.handleChange}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <AttachMoney />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      type="number"
                      label="Maximum Stipend"
                      name="stipend.max"
                      value={formik.values.stipend.max}
                      onChange={formik.handleChange}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <AttachMoney />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      type="number"
                      label="Duration (months)"
                      name="duration"
                      value={formik.values.duration}
                      onChange={formik.handleChange}
                    />
                  </Grid>
                </>
              ) : (
                <>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      type="number"
                      label="Minimum Salary (per annum)"
                      name="salary.min"
                      value={formik.values.salary.min}
                      onChange={formik.handleChange}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <AttachMoney />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      type="number"
                      label="Maximum Salary (per annum)"
                      name="salary.max"
                      value={formik.values.salary.max}
                      onChange={formik.handleChange}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <AttachMoney />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>
                </>
              )}
            </Grid>
          </Box>
        );

      case 1:
        return (
          <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle1" gutterBottom fontWeight="bold">
              Requirements & Skills
            </Typography>
            
            <Grid container spacing={3}>
              {/* Requirements */}
              <Grid item xs={12}>
                <Typography variant="subtitle2" gutterBottom>
                  Job Requirements
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                  {formik.values.requirements.map((req, index) => (
                    <Chip
                      key={index}
                      label={req}
                      onDelete={() => removeRequirement(index)}
                      color="primary"
                      variant="outlined"
                    />
                  ))}
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <TextField
                    size="small"
                    label="Add Requirement"
                    value={newRequirement}
                    onChange={(e) => setNewRequirement(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addRequirement()}
                    sx={{ flexGrow: 1, mr: 1 }}
                  />
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={addRequirement}
                    disabled={!newRequirement}
                  >
                    Add
                  </Button>
                </Box>
              </Grid>

              {/* Skills */}
              <Grid item xs={12}>
                <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>
                  Required Skills
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                  {formik.values.skillsRequired.map((skill, index) => (
                    <Chip
                      key={index}
                      label={skill}
                      onDelete={() => removeSkill(index)}
                      color="secondary"
                      variant="outlined"
                    />
                  ))}
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <TextField
                    size="small"
                    label="Add Skill"
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addSkill()}
                    sx={{ flexGrow: 1, mr: 1 }}
                  />
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={addSkill}
                    disabled={!newSkill}
                  >
                    Add
                  </Button>
                </Box>
              </Grid>

              {/* Responsibilities */}
              <Grid item xs={12}>
                <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>
                  Key Responsibilities
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                  {formik.values.responsibilities.map((resp, index) => (
                    <Chip
                      key={index}
                      label={resp}
                      onDelete={() => removeResponsibility(index)}
                      variant="outlined"
                    />
                  ))}
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <TextField
                    size="small"
                    label="Add Responsibility"
                    value={newResponsibility}
                    onChange={(e) => setNewResponsibility(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addResponsibility()}
                    sx={{ flexGrow: 1, mr: 1 }}
                  />
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={addResponsibility}
                    disabled={!newResponsibility}
                  >
                    Add
                  </Button>
                </Box>
              </Grid>

              <Grid item xs={12}>
                <Divider sx={{ my: 2 }} />
                <Typography variant="subtitle1" gutterBottom fontWeight="bold">
                  Eligibility Criteria
                </Typography>
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="Minimum CGPA"
                  name="eligibility.minCGPA"
                  value={formik.values.eligibility.minCGPA}
                  onChange={formik.handleChange}
                  inputProps={{ step: 0.1, min: 0, max: 10 }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <School />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="Maximum Backlogs"
                  name="eligibility.maxBacklogs"
                  value={formik.values.eligibility.maxBacklogs}
                  onChange={formik.handleChange}
                  inputProps={{ min: 0 }}
                />
              </Grid>
            </Grid>
          </Box>
        );

      case 2:
        return (
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6" gutterBottom>
              Review Your Job Posting
            </Typography>
            
            <Card variant="outlined" sx={{ mt: 3 }}>
              <CardContent>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <Typography variant="h5" gutterBottom>
                      {formik.values.title}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                      <Chip label={formik.values.type} color="primary" size="small" />
                      <Chip label={formik.values.workMode} size="small" />
                      <Chip 
                        label={`${formik.values.openings} ${formik.values.openings === 1 ? 'Opening' : 'Openings'}`} 
                        size="small" 
                      />
                    </Box>
                  </Grid>

                  <Grid item xs={12}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Description
                    </Typography>
                    <Typography variant="body2" paragraph>
                      {formik.values.description}
                    </Typography>
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Location
                    </Typography>
                    <Typography variant="body2">{formik.values.location}</Typography>
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Deadline
                    </Typography>
                    <Typography variant="body2">
                      {formik.values.deadline?.toLocaleDateString()}
                    </Typography>
                  </Grid>

                  {formik.values.type === 'Internship' ? (
                    <Grid item xs={12} sm={6}>
                      <Typography variant="subtitle2" color="text.secondary">
                        Stipend
                      </Typography>
                      <Typography variant="body2">
                        ₹{formik.values.stipend.min} - ₹{formik.values.stipend.max} per month
                      </Typography>
                    </Grid>
                  ) : (
                    <Grid item xs={12} sm={6}>
                      <Typography variant="subtitle2" color="text.secondary">
                        Salary
                      </Typography>
                      <Typography variant="body2">
                        ₹{formik.values.salary.min.toLocaleString()} - ₹{formik.values.salary.max.toLocaleString()} per annum
                      </Typography>
                    </Grid>
                  )}

                  <Grid item xs={12}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Requirements
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1 }}>
                      {formik.values.requirements.map((req, i) => (
                        <Chip key={i} label={req} size="small" variant="outlined" />
                      ))}
                    </Box>
                  </Grid>

                  <Grid item xs={12}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Required Skills
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1 }}>
                      {formik.values.skillsRequired.map((skill, i) => (
                        <Chip key={i} label={skill} size="small" color="secondary" variant="outlined" />
                      ))}
                    </Box>
                  </Grid>

                  <Grid item xs={12}>
                    <Typography variant="subtitle2" color="text.secondary">
                      Eligibility
                    </Typography>
                    <Typography variant="body2">
                      Minimum CGPA: {formik.values.eligibility.minCGPA} | 
                      Maximum Backlogs: {formik.values.eligibility.maxBacklogs}
                    </Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Box>
        );

      default:
        return 'Unknown step';
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Paper sx={{ p: 4 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
          <WorkIcon sx={{ fontSize: 40, color: 'primary.main', mr: 2 }} />
          <Box>
            <Typography variant="h4" gutterBottom>
              Post New Opportunity
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Create a job or internship posting to attract talented candidates
            </Typography>
          </Box>
        </Box>

        {/* Stepper */}
        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {/* Form Content */}
        <form onSubmit={formik.handleSubmit}>
          {getStepContent(activeStep)}

          {/* Navigation Buttons */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
            <Button
              disabled={activeStep === 0}
              onClick={handleBack}
              variant="outlined"
            >
              Back
            </Button>
            <Box>
              {activeStep === steps.length - 1 ? (
                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  disabled={formik.isSubmitting}
                >
                  {formik.isSubmitting ? 'Posting...' : 'Post Opportunity'}
                </Button>
              ) : (
                <Button
                  variant="contained"
                  onClick={handleNext}
                >
                  Next
                </Button>
              )}
            </Box>
          </Box>
        </form>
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

export default PostOpportunity;