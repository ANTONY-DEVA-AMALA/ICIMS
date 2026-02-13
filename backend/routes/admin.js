const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getUsers,
  getUserById,
  updateUserStatus,
  getPendingCompanies,
  verifyCompany,
  getAllOpportunities,
  generatePlacementReport,
  deleteUser
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

// All routes require admin authorization
router.use(protect);
router.use(authorize('admin'));

// Dashboard
router.get('/dashboard', getDashboardStats);

// User management
router.get('/users', getUsers);
router.get('/users/:id', getUserById);
router.put('/users/:id/status', updateUserStatus);
router.delete('/users/:id', deleteUser);

// Company verification
router.get('/companies/pending', getPendingCompanies);
router.put('/companies/:id/verify', verifyCompany);

// Opportunities
router.get('/opportunities', getAllOpportunities);

// Reports
router.get('/reports/placements', generatePlacementReport);

module.exports = router;