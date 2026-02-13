const express = require('express');
const router = express.Router();
const {
  getOpportunities,
  getOpportunity,
  updateOpportunity,
  deleteOpportunity,
  getOpportunityStats
} = require('../controllers/opportunityController');
const { protect, authorize } = require('../middleware/auth');
const { validate, validationRules } = require('../utils/validation');

// Public routes
router.get('/', getOpportunities);
router.get('/:id', getOpportunity);

// Protected routes
router.use(protect);

// Company-specific routes
router.put('/:id', authorize('company'), validate(validationRules.opportunity), updateOpportunity);
router.delete('/:id', authorize('company'), deleteOpportunity);
router.get('/:id/stats', authorize('company'), getOpportunityStats);

module.exports = router;