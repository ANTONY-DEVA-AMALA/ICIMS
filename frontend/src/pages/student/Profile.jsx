import React, { useState, useEffect } from 'react';
import { studentAPI } from '../../services/api';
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
  CardActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  LinearProgress,
} from '@mui/material';
import {
  Edit as EditIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  CloudUpload as CloudUploadIcon,
  School as SchoolIcon,
  Work as WorkIcon,
  LinkedIn,
  GitHub,
  Language,
} from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';
import { useFormik } from 'formik';
import * as Yup from 'yup';

const validationSchema = Yup.object({
  personalInfo: Yup.object({
    name: Yup.string().required('Full name is required'),
    phone: Yup.string()
      .matches(/^[0-9]{10}$/, 'Phone number must be 10 digits')
      .required('Phone number is required'),
    address: Yup.string().required('Address is required'),
  }),
  academicInfo: Yup.object({
    rollNo: Yup.string().required('Roll number is required'),
    department: Yup.string().required('Department is required'),
    batch: Yup.number()
      .min(2000, 'Invalid batch year')
      .max(new Date().getFullYear() + 4, 'Invalid batch year')
      .required('Batch year is required'),
    cgpa: Yup.number()
      .min(0, 'CGPA must be between 0 and 10')
      .max(10, 'CGPA must be between 0 and 10')
      .required('CGPA is required'),
    backlogs: Yup.number().min(0, 'Backlogs cannot be negative'),
  }),
});

const StudentProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [newSkill, setNewSkill] = useState('');
  const [newProject, setNewProject] = useState({
    title: '',
    description: '',
    technologies: '',
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await studentAPI.getProfile();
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
      personalInfo: profile?.personalInfo || {
        name: '',
        phone: '',
        address: '',
        dateOfBirth: '',
        gender: '',
      },
      academicInfo: profile?.academicInfo || {
        rollNo: '',
        department: '',
        batch: '',
        cgpa: '',
        backlogs: 0,
        currentSemester: '',
      },
      skills: profile?.skills || [],
      projects: profile?.projects || [],
      socialLinks: profile?.socialLinks || {
        linkedin: '',
        github: '',
        portfolio: '',
      },
    },
    validationSchema,
    enableReinitialize: true,
    onSubmit: async (values) => {
      try {
        await studentAPI.updateProfile(values);
        setProfile({ ...profile, ...values });
        setEditing(false);
        showSnackbar('Profile updated successfully', 'success');
      } catch (error) {
        showSnackbar('Failed to update profile', 'error');
      }
    },
  });

  const handleResumeUpload = async (file) => {
    try {
      await studentAPI.uploadResume(file);
      showSnackbar('Resume uploaded successfully', 'success');
      fetchProfile();
    } catch (error) {
      showSnackbar('Failed to upload resume', 'error');
    }
  };

  const { getRootProps, getInputProps } = useDropzone({
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    maxSize: 5 * 1024 * 1024,
    onDropAccepted: (files) => handleResumeUpload(files[0]),
  });

  const addSkill = () => {
    if (newSkill.trim()) {
      const skills = [...formik.values.skills, { name: newSkill, level: 'Intermediate' }];
      formik.setFieldValue('skills', skills);
      setNewSkill('');
    }
  };

  const removeSkill = (index) => {
    const skills = formik.values.skills.filter((_, i) => i !== index);
    formik.setFieldValue('skills', skills);
  };

  const addProject = () => {
    if (newProject.title && newProject.description) {
      const projects = [
        ...formik.values.projects,
        {
          ...newProject,
          technologies: newProject.technologies.split(',').map(t => t.trim()),
        },
      ];
      formik.setFieldValue('projects', projects);
      setNewProject({ title: '', description: '', technologies: '' });
    }
  };

  const removeProject = (index) => {
    const projects = formik.values.projects.filter((_, i) => i !== index);
    formik.setFieldValue('projects', projects);
  };

  const showSnackbar = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  if (loading) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ mt: 4 }}>
          <LinearProgress />
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Paper sx={{ p: 4 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <SchoolIcon sx={{ fontSize: 40, color: 'primary.main', mr: 2 }} />
            <Box>
              <Typography variant="h4" gutterBottom>
                Student Profile
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Manage your personal and academic information
              </Typography>
            </Box>
          </Box>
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

        <Grid container spacing={4}>
          {/* Left Column - Personal Info & Resume */}
          <Grid item xs={12} md={4}>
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
                {formik.values.personalInfo.name?.charAt(0) || 'S'}
              </Avatar>
              
              {editing ? (
                <TextField
                  fullWidth
                  label="Full Name"
                  name="personalInfo.name"
                  value={formik.values.personalInfo.name}
                  onChange={formik.handleChange}
                  error={formik.touched.personalInfo?.name && Boolean(formik.errors.personalInfo?.name)}
                  helperText={formik.touched.personalInfo?.name && formik.errors.personalInfo?.name}
                  sx={{ mb: 2 }}
                />
              ) : (
                <>
                  <Typography variant="h5" gutterBottom>
                    {formik.values.personalInfo.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    {formik.values.academicInfo.rollNo}
                  </Typography>
                </>
              )}
            </Box>

            <Divider sx={{ my: 2 }} />

            {/* Resume Upload */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle1" gutterBottom fontWeight="bold">
                Resume
              </Typography>
              {profile?.resumeUrl ? (
                <Card variant="outlined" sx={{ mb: 2 }}>
                  <CardContent>
                    <Typography variant="body2" noWrap>
                      📄 {profile.resumeUrl.split('/').pop()}
                    </Typography>
                  </CardContent>
                  <CardActions>
                    <Button
                      size="small"
                      href={profile.resumeUrl}
                      target="_blank"
                    >
                      View
                    </Button>
                    <Button
                      size="small"
                      color="error"
                      onClick={() => {/* Handle delete */}}
                    >
                      Delete
                    </Button>
                  </CardActions>
                </Card>
              ) : null}
              
              {editing && (
                <Box
                  {...getRootProps()}
                  sx={{
                    border: '2px dashed',
                    borderColor: 'primary.main',
                    borderRadius: 2,
                    p: 3,
                    textAlign: 'center',
                    cursor: 'pointer',
                    bgcolor: 'action.hover',
                  }}
                >
                  <input {...getInputProps()} />
                  <CloudUploadIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                  <Typography variant="body2">
                    Drag & drop your resume here, or click to select
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Supported formats: PDF, DOC, DOCX (Max 5MB)
                  </Typography>
                </Box>
              )}
            </Box>

            <Divider sx={{ my: 2 }} />

            {/* Social Links */}
            <Box>
              <Typography variant="subtitle1" gutterBottom fontWeight="bold">
                Social Links
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    size="small"
                    label="LinkedIn"
                    name="socialLinks.linkedin"
                    value={formik.values.socialLinks.linkedin}
                    onChange={formik.handleChange}
                    disabled={!editing}
                    InputProps={{
                      startAdornment: <LinkedIn sx={{ mr: 1, color: 'text.secondary' }} />,
                    }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    size="small"
                    label="GitHub"
                    name="socialLinks.github"
                    value={formik.values.socialLinks.github}
                    onChange={formik.handleChange}
                    disabled={!editing}
                    InputProps={{
                      startAdornment: <GitHub sx={{ mr: 1, color: 'text.secondary' }} />,
                    }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Portfolio"
                    name="socialLinks.portfolio"
                    value={formik.values.socialLinks.portfolio}
                    onChange={formik.handleChange}
                    disabled={!editing}
                    InputProps={{
                      startAdornment: <Language sx={{ mr: 1, color: 'text.secondary' }} />,
                    }}
                  />
                </Grid>
              </Grid>
            </Box>
          </Grid>

          {/* Right Column - Academic & Skills */}
          <Grid item xs={12} md={8}>
            {/* Academic Information */}
            <Paper variant="outlined" sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Academic Information
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Roll Number"
                    name="academicInfo.rollNo"
                    value={formik.values.academicInfo.rollNo}
                    onChange={formik.handleChange}
                    disabled={!editing}
                    error={formik.touched.academicInfo?.rollNo && Boolean(formik.errors.academicInfo?.rollNo)}
                    helperText={formik.touched.academicInfo?.rollNo && formik.errors.academicInfo?.rollNo}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth disabled={!editing}>
                    <InputLabel>Department</InputLabel>
                    <Select
                      name="academicInfo.department"
                      value={formik.values.academicInfo.department}
                      onChange={formik.handleChange}
                      label="Department"
                    >
                      <MenuItem value="CSE">Computer Science Engineering</MenuItem>
                      <MenuItem value="IT">Information Technology</MenuItem>
                      <MenuItem value="ECE">Electronics & Communication</MenuItem>
                      <MenuItem value="EEE">Electrical & Electronics</MenuItem>
                      <MenuItem value="MECH">Mechanical Engineering</MenuItem>
                      <MenuItem value="CIVIL">Civil Engineering</MenuItem>
                      <MenuItem value="MBA">MBA</MenuItem>
                      <MenuItem value="MCA">MCA</MenuItem>
                      <MenuItem value="OTHER">Other</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Batch Year"
                    name="academicInfo.batch"
                    type="number"
                    value={formik.values.academicInfo.batch}
                    onChange={formik.handleChange}
                    disabled={!editing}
                    error={formik.touched.academicInfo?.batch && Boolean(formik.errors.academicInfo?.batch)}
                    helperText={formik.touched.academicInfo?.batch && formik.errors.academicInfo?.batch}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="CGPA"
                    name="academicInfo.cgpa"
                    type="number"
                    inputProps={{ step: 0.01 }}
                    value={formik.values.academicInfo.cgpa}
                    onChange={formik.handleChange}
                    disabled={!editing}
                    error={formik.touched.academicInfo?.cgpa && Boolean(formik.errors.academicInfo?.cgpa)}
                    helperText={formik.touched.academicInfo?.cgpa && formik.errors.academicInfo?.cgpa}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Backlogs"
                    name="academicInfo.backlogs"
                    type="number"
                    value={formik.values.academicInfo.backlogs}
                    onChange={formik.handleChange}
                    disabled={!editing}
                  />
                </Grid>
              </Grid>
            </Paper>

            {/* Skills */}
            <Paper variant="outlined" sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Skills
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                {formik.values.skills.map((skill, index) => (
                  <Chip
                    key={index}
                    label={skill.name || skill}
                    onDelete={editing ? () => removeSkill(index) : undefined}
                    color="primary"
                    variant="outlined"
                  />
                ))}
              </Box>
              
              {editing && (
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
              )}
            </Paper>

            {/* Projects */}
            <Paper variant="outlined" sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Projects
              </Typography>
              
              {formik.values.projects.map((project, index) => (
                <Card key={index} variant="outlined" sx={{ mb: 2 }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="subtitle1" fontWeight="bold">
                        {project.title}
                      </Typography>
                      {editing && (
                        <IconButton size="small" onClick={() => removeProject(index)}>
                          <DeleteIcon />
                        </IconButton>
                      )}
                    </Box>
                    <Typography variant="body2" color="text.secondary" paragraph>
                      {project.description}
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {project.technologies?.map((tech, i) => (
                        <Chip key={i} label={tech} size="small" variant="outlined" />
                      ))}
                    </Box>
                  </CardContent>
                </Card>
              ))}

              {editing && (
                <Card variant="outlined" sx={{ p: 2, bgcolor: 'action.hover' }}>
                  <Typography variant="subtitle2" gutterBottom>
                    Add New Project
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Project Title"
                        value={newProject.title}
                        onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Description"
                        multiline
                        rows={2}
                        value={newProject.description}
                        onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Technologies (comma separated)"
                        value={newProject.technologies}
                        onChange={(e) => setNewProject({ ...newProject, technologies: e.target.value })}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={addProject}
                        disabled={!newProject.title || !newProject.description}
                      >
                        Add Project
                      </Button>
                    </Grid>
                  </Grid>
                </Card>
              )}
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

export default StudentProfile;