const express = require('express');
const router = express.Router();
const {
  getProfile,
  updateProfile,
  uploadLogo,
  createOpportunity,
  getOpportunities,
  getApplications,
  updateApplicationStatus,
  scheduleInterview
} = require('../controllers/companyController');
const { protect, authorize, checkVerification } = require('../middleware/auth');
const { uploadResume: uploadMiddleware, handleUploadError } = require('../middleware/upload');
const { validate, validationRules } = require('../utils/validation');

// All routes require company authorization
router.use(protect);
router.use(authorize('company'));

// Profile routes
router.get('/profile', getProfile);
router.put('/profile', validate(validationRules.companyProfile), updateProfile);
router.post('/logo', uploadMiddleware, handleUploadError, uploadLogo);

// Opportunity routes (require verification)
router.use(checkVerification);
router.post('/opportunities', validate(validationRules.opportunity), createOpportunity);
router.get('/opportunities', getOpportunities);
router.get('/opportunities/:id/applications', getApplications);

// Application management
router.put('/applications/:id/status', validate(validationRules.applicationStatus), updateApplicationStatus);
router.post('/applications/:id/schedule-interview', scheduleInterview);

module.exports = router;