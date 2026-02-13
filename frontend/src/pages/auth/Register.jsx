import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Alert,
  Divider,
  RadioGroup,
  Radio,
  FormControlLabel,
  FormControl,
  FormLabel,
  Stepper,
  Step,
  StepLabel,
  IconButton,
  InputAdornment,
} from '@mui/material';
import { Visibility, VisibilityOff, PersonAdd } from '@mui/icons-material';
import { useFormik } from 'formik';
import * as Yup from 'yup';

const steps = ['Select Role', 'Account Details', 'Profile Information'];

const validationSchemas = {
  role: Yup.object({
    role: Yup.string().required('Please select a role'),
  }),
  account: Yup.object({
    email: Yup.string()
      .email('Invalid email address')
      .required('Email is required'),
    password: Yup.string()
      .min(6, 'Password must be at least 6 characters')
      .required('Password is required'),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref('password'), null], 'Passwords must match')
      .required('Please confirm your password'),
  }),
  student: Yup.object({
    name: Yup.string().required('Full name is required'),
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
    phone: Yup.string()
      .matches(/^[0-9]{10}$/, 'Phone number must be 10 digits')
      .required('Phone number is required'),
  }),
  company: Yup.object({
    companyName: Yup.string().required('Company name is required'),
    industry: Yup.string().required('Industry type is required'),
    description: Yup.string()
      .min(10, 'Description must be at least 10 characters')
      .required('Company description is required'),
    contactName: Yup.string().required('Contact person name is required'),
    contactEmail: Yup.string()
      .email('Invalid email address')
      .required('Contact email is required'),
    contactPhone: Yup.string()
      .matches(/^[0-9]{10}$/, 'Phone number must be 10 digits'),
  }),
};

const Register = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [activeStep, setActiveStep] = useState(0);
  const [role, setRole] = useState('student');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const formik = useFormik({
    initialValues: {
      role: 'student',
      email: '',
      password: '',
      confirmPassword: '',
      // Student fields
      name: '',
      rollNo: '',
      department: '',
      batch: '',
      cgpa: '',
      phone: '',
      address: '',
      // Company fields
      companyName: '',
      industry: '',
      size: 'Small (1-50)',
      description: '',
      website: '',
      contactName: '',
      contactDesignation: '',
      contactEmail: '',
      contactPhone: '',
    },
    validationSchema: () => {
      if (activeStep === 0) return validationSchemas.role;
      if (activeStep === 1) return validationSchemas.account;
      if (activeStep === 2) {
        return role === 'student' 
          ? validationSchemas.student 
          : validationSchemas.company;
      }
    },
    onSubmit: async (values) => {
      const userData = {
        email: values.email,
        password: values.password,
        role: values.role,
      };

      if (values.role === 'student') {
        userData.personalInfo = {
          name: values.name,
          phone: values.phone,
          address: values.address,
        };
        userData.academicInfo = {
          rollNo: values.rollNo,
          department: values.department,
          batch: parseInt(values.batch),
          cgpa: parseFloat(values.cgpa),
        };
      } else if (values.role === 'company') {
        userData.companyInfo = {
          name: values.companyName,
          description: values.description,
          website: values.website,
          industry: values.industry,
          size: values.size,
        };
        userData.contactPerson = {
          name: values.contactName,
          designation: values.contactDesignation,
          email: values.contactEmail,
          phone: values.contactPhone,
        };
      }

      const result = await register(userData);
      if (result.success) {
        navigate(`/${result.user.role}/dashboard`);
      } else {
        setError(result.error);
      }
    },
  });

  const handleNext = () => {
    formik.validateForm().then((errors) => {
      if (Object.keys(errors).length === 0) {
        setActiveStep((prev) => prev + 1);
        setError('');
      } else {
        formik.setTouched({
          ...(activeStep === 0 && { role: true }),
          ...(activeStep === 1 && { 
            email: true, 
            password: true, 
            confirmPassword: true 
          }),
          ...(activeStep === 2 && role === 'student' && {
            name: true,
            rollNo: true,
            department: true,
            batch: true,
            cgpa: true,
            phone: true,
          }),
          ...(activeStep === 2 && role === 'company' && {
            companyName: true,
            industry: true,
            description: true,
            contactName: true,
            contactEmail: true,
          }),
        });
      }
    });
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
    setError('');
  };

  const getStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Box sx={{ mt: 3 }}>
            <FormControl component="fieldset">
              <FormLabel component="legend">I want to register as</FormLabel>
              <RadioGroup
                row
                name="role"
                value={formik.values.role}
                onChange={(e) => {
                  setRole(e.target.value);
                  formik.setFieldValue('role', e.target.value);
                }}
              >
                <FormControlLabel value="student" control={<Radio />} label="Student" />
                <FormControlLabel value="company" control={<Radio />} label="Company" />
              </RadioGroup>
            </FormControl>
          </Box>
        );

      case 1:
        return (
          <Box sx={{ mt: 2 }}>
            <TextField
              fullWidth
              id="email"
              name="email"
              label="Email Address"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.email && Boolean(formik.errors.email)}
              helperText={formik.touched.email && formik.errors.email}
              margin="normal"
            />
            <TextField
              fullWidth
              id="password"
              name="password"
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={formik.values.password}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.password && Boolean(formik.errors.password)}
              helperText={formik.touched.password && formik.errors.password}
              margin="normal"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              fullWidth
              id="confirmPassword"
              name="confirmPassword"
              label="Confirm Password"
              type="password"
              value={formik.values.confirmPassword}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.confirmPassword && Boolean(formik.errors.confirmPassword)}
              helperText={formik.touched.confirmPassword && formik.errors.confirmPassword}
              margin="normal"
            />
          </Box>
        );

      case 2:
        return role === 'student' ? (
          <Box sx={{ mt: 2 }}>
            <TextField
              fullWidth
              id="name"
              name="name"
              label="Full Name"
              value={formik.values.name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.name && Boolean(formik.errors.name)}
              helperText={formik.touched.name && formik.errors.name}
              margin="normal"
            />
            <TextField
              fullWidth
              id="rollNo"
              name="rollNo"
              label="Roll Number"
              value={formik.values.rollNo}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.rollNo && Boolean(formik.errors.rollNo)}
              helperText={formik.touched.rollNo && formik.errors.rollNo}
              margin="normal"
            />
            <TextField
              fullWidth
              id="department"
              name="department"
              label="Department"
              value={formik.values.department}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.department && Boolean(formik.errors.department)}
              helperText={formik.touched.department && formik.errors.department}
              margin="normal"
            />
            <TextField
              fullWidth
              id="batch"
              name="batch"
              label="Batch Year"
              type="number"
              value={formik.values.batch}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.batch && Boolean(formik.errors.batch)}
              helperText={formik.touched.batch && formik.errors.batch}
              margin="normal"
            />
            <TextField
              fullWidth
              id="cgpa"
              name="cgpa"
              label="CGPA"
              type="number"
              inputProps={{ step: 0.01 }}
              value={formik.values.cgpa}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.cgpa && Boolean(formik.errors.cgpa)}
              helperText={formik.touched.cgpa && formik.errors.cgpa}
              margin="normal"
            />
            <TextField
              fullWidth
              id="phone"
              name="phone"
              label="Phone Number"
              value={formik.values.phone}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.phone && Boolean(formik.errors.phone)}
              helperText={formik.touched.phone && formik.errors.phone}
              margin="normal"
            />
            <TextField
              fullWidth
              id="address"
              name="address"
              label="Address"
              multiline
              rows={2}
              value={formik.values.address}
              onChange={formik.handleChange}
              margin="normal"
            />
          </Box>
        ) : (
          <Box sx={{ mt: 2 }}>
            <TextField
              fullWidth
              id="companyName"
              name="companyName"
              label="Company Name"
              value={formik.values.companyName}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.companyName && Boolean(formik.errors.companyName)}
              helperText={formik.touched.companyName && formik.errors.companyName}
              margin="normal"
            />
            <TextField
              fullWidth
              id="industry"
              name="industry"
              label="Industry Type"
              value={formik.values.industry}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.industry && Boolean(formik.errors.industry)}
              helperText={formik.touched.industry && formik.errors.industry}
              margin="normal"
            />
            <FormControl fullWidth margin="normal">
              <FormLabel>Company Size</FormLabel>
              <RadioGroup
                row
                name="size"
                value={formik.values.size}
                onChange={formik.handleChange}
              >
                <FormControlLabel value="Small (1-50)" control={<Radio />} label="Small" />
                <FormControlLabel value="Medium (51-200)" control={<Radio />} label="Medium" />
                <FormControlLabel value="Large (201-500)" control={<Radio />} label="Large" />
                <FormControlLabel value="Enterprise (500+)" control={<Radio />} label="Enterprise" />
              </RadioGroup>
            </FormControl>
            <TextField
              fullWidth
              id="description"
              name="description"
              label="Company Description"
              multiline
              rows={3}
              value={formik.values.description}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.description && Boolean(formik.errors.description)}
              helperText={formik.touched.description && formik.errors.description}
              margin="normal"
            />
            <TextField
              fullWidth
              id="website"
              name="website"
              label="Website URL"
              value={formik.values.website}
              onChange={formik.handleChange}
              margin="normal"
            />
            <Typography variant="subtitle1" sx={{ mt: 2, mb: 1 }}>
              Contact Person Details
            </Typography>
            <TextField
              fullWidth
              id="contactName"
              name="contactName"
              label="Contact Person Name"
              value={formik.values.contactName}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.contactName && Boolean(formik.errors.contactName)}
              helperText={formik.touched.contactName && formik.errors.contactName}
              margin="normal"
            />
            <TextField
              fullWidth
              id="contactDesignation"
              name="contactDesignation"
              label="Designation"
              value={formik.values.contactDesignation}
              onChange={formik.handleChange}
              margin="normal"
            />
            <TextField
              fullWidth
              id="contactEmail"
              name="contactEmail"
              label="Contact Email"
              value={formik.values.contactEmail}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.contactEmail && Boolean(formik.errors.contactEmail)}
              helperText={formik.touched.contactEmail && formik.errors.contactEmail}
              margin="normal"
            />
            <TextField
              fullWidth
              id="contactPhone"
              name="contactPhone"
              label="Contact Phone"
              value={formik.values.contactPhone}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.contactPhone && Boolean(formik.errors.contactPhone)}
              helperText={formik.touched.contactPhone && formik.errors.contactPhone}
              margin="normal"
            />
          </Box>
        );

      default:
        return 'Unknown step';
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Typography variant="h4" component="h1" gutterBottom color="primary">
            Create Account
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Join ICIMS to start your journey
          </Typography>
        </Box>

        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <form onSubmit={formik.handleSubmit}>
          {getStepContent(activeStep)}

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
                  startIcon={<PersonAdd />}
                  disabled={formik.isSubmitting}
                >
                  {formik.isSubmitting ? 'Creating...' : 'Create Account'}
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

        <Divider sx={{ my: 3 }}>
          <Typography variant="body2" color="text.secondary">
            Already have an account?
          </Typography>
        </Divider>

        <Button
          component={Link}
          to="/login"
          fullWidth
          variant="outlined"
        >
          Sign In
        </Button>
      </Paper>
    </Container>
  );
};

export default Register;