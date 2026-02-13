const express = require('express');
const router = express.Router();
const {
  getProfile,
  updateProfile,
  uploadResume,
  getApplications,
  getOpportunities,
  getRecommendations, // ✅ ADD THIS IMPORT
  applyForOpportunity
} = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/auth');
const { uploadResume: uploadMiddleware, handleUploadError } = require('../middleware/upload');

router.use(protect);
router.use(authorize('student'));

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.post('/resume', uploadMiddleware, handleUploadError, uploadResume);
router.get('/applications', getApplications);
router.get('/opportunities', getOpportunities);
router.get('/recommendations', getRecommendations); // ✅ ADD THIS ROUTE
router.post('/opportunities/:id/apply', applyForOpportunity);

module.exports = router;