const express = require('express');
const router = express.Router();
const {
  getApplication,
  withdrawApplication,
  addFeedback
} = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

router.get('/:id', getApplication);

// Student routes
router.delete('/:id', authorize('student'), withdrawApplication);

// Company routes
router.post('/:id/feedback', authorize('company'), addFeedback);

module.exports = router;