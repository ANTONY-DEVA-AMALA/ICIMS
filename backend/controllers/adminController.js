const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const CompanyProfile = require('../models/CompanyProfile');
const Opportunity = require('../models/Opportunity');
const Application = require('../models/Application');
const { ErrorResponse } = require('../middleware/error');

// @desc    Get dashboard statistics
// @route   GET /api/v1/admin/dashboard
// @access  Private (Admin only)
exports.getDashboardStats = async (req, res, next) => {
  try {
    // Get counts in parallel
    const [
      totalStudents,
      totalCompanies,
      totalOpportunities,
      totalApplications,
      pendingVerifications,
      activeOpportunities
    ] = await Promise.all([
      User.countDocuments({ role: 'student', isActive: true }),
      User.countDocuments({ role: 'company', isActive: true }),
      Opportunity.countDocuments(),
      Application.countDocuments(),
      CompanyProfile.countDocuments({ isVerified: false }),
      Opportunity.countDocuments({ status: 'Active', deadline: { $gte: new Date() } })
    ]);

    // Get recent applications
    const recentApplications = await Application.find()
      .populate({
        path: 'student',
        select: 'personalInfo.name',
        populate: {
          path: 'user',
          select: 'email'
        }
      })
      .populate({
        path: 'opportunity',
        select: 'title',
        populate: {
          path: 'company',
          select: 'companyInfo.name'
        }
      })
      .sort('-appliedAt')
      .limit(10);

    // Get placement statistics
    const placementStats = await Application.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        counts: {
          students: totalStudents,
          companies: totalCompanies,
          opportunities: totalOpportunities,
          applications: totalApplications,
          pendingVerifications,
          activeOpportunities
        },
        recentApplications,
        placementStats
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all users with filtering
// @route   GET /api/v1/admin/users
// @access  Private (Admin only)
exports.getUsers = async (req, res, next) => {
  try {
    const { role, isVerified, isActive, page = 1, limit = 20 } = req.query;

    // Build filter
    const filter = {};
    if (role) filter.role = role;
    if (isVerified !== undefined) filter.isVerified = isVerified === 'true';
    if (isActive !== undefined) filter.isActive = isActive === 'true';

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const users = await User.find(filter)
      .select('-password')
      .skip(skip)
      .limit(parseInt(limit))
      .sort('-createdAt');

    const total = await User.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: users.length,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        limit: parseInt(limit)
      },
      data: users
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get user by ID
// @route   GET /api/v1/admin/users/:id
// @access  Private (Admin only)
exports.getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      return next(new ErrorResponse('User not found', 404));
    }

    // Get role-specific profile
    let profile = null;
    if (user.role === 'student') {
      profile = await StudentProfile.findOne({ user: user._id });
    } else if (user.role === 'company') {
      profile = await CompanyProfile.findOne({ user: user._id });
    }

    res.status(200).json({
      success: true,
      data: {
        user,
        profile
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update user status
// @route   PUT /api/v1/admin/users/:id/status
// @access  Private (Admin only)
exports.updateUserStatus = async (req, res, next) => {
  try {
    const { isActive } = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return next(new ErrorResponse('User not found', 404));
    }

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get pending company verifications
// @route   GET /api/v1/admin/companies/pending
// @access  Private (Admin only)
exports.getPendingCompanies = async (req, res, next) => {
  try {
    const companies = await CompanyProfile.find({ isVerified: false })
      .populate('user', 'email createdAt')
      .sort('createdAt');

    res.status(200).json({
      success: true,
      count: companies.length,
      data: companies
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Verify company
// @route   PUT /api/v1/admin/companies/:id/verify
// @access  Private (Admin only)
exports.verifyCompany = async (req, res, next) => {
  try {
    const { isVerified, verificationNotes } = req.body;

    const company = await CompanyProfile.findByIdAndUpdate(
      req.params.id,
      {
        isVerified,
        verifiedBy: req.user.id,
        verifiedAt: new Date(),
        verificationNotes
      },
      { new: true, runValidators: true }
    ).populate('user', 'email');

    if (!company) {
      return next(new ErrorResponse('Company not found', 404));
    }

    // Update user's isVerified status
    await User.findByIdAndUpdate(company.user._id, { isVerified });

    res.status(200).json({
      success: true,
      data: company
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all opportunities with filters
// @route   GET /api/v1/admin/opportunities
// @access  Private (Admin only)
exports.getAllOpportunities = async (req, res, next) => {
  try {
    const { status, type, page = 1, limit = 20 } = req.query;

    // Build filter
    const filter = {};
    if (status) filter.status = status;
    if (type) filter.type = type;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const opportunities = await Opportunity.find(filter)
      .populate('company', 'companyInfo.name companyInfo.industry')
      .skip(skip)
      .limit(parseInt(limit))
      .sort('-createdAt');

    const total = await Opportunity.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: opportunities.length,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        limit: parseInt(limit)
      },
      data: opportunities
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Generate placement report
// @route   GET /api/v1/admin/reports/placements
// @access  Private (Admin only)
exports.generatePlacementReport = async (req, res, next) => {
  try {
    const { startDate, endDate, department, batch } = req.query;

    // Build match criteria
    const matchCriteria = {};
    
    if (startDate || endDate) {
      matchCriteria.appliedAt = {};
      if (startDate) matchCriteria.appliedAt.$gte = new Date(startDate);
      if (endDate) matchCriteria.appliedAt.$lte = new Date(endDate);
    }

    // Get applications with filters
    const applications = await Application.aggregate([
      {
        $match: matchCriteria
      },
      {
        $lookup: {
          from: 'studentprofiles',
          localField: 'student',
          foreignField: '_id',
          as: 'studentInfo'
        }
      },
      {
        $unwind: '$studentInfo'
      },
      {
        $match: {
          ...(department && { 'studentInfo.academicInfo.department': department }),
          ...(batch && { 'studentInfo.academicInfo.batch': parseInt(batch) })
        }
      },
      {
        $lookup: {
          from: 'opportunities',
          localField: 'opportunity',
          foreignField: '_id',
          as: 'opportunityInfo'
        }
      },
      {
        $unwind: '$opportunityInfo'
      },
      {
        $lookup: {
          from: 'companyprofiles',
          localField: 'opportunityInfo.company',
          foreignField: '_id',
          as: 'companyInfo'
        }
      },
      {
        $unwind: '$companyInfo'
      },
      {
        $group: {
          _id: {
            department: '$studentInfo.academicInfo.department',
            batch: '$studentInfo.academicInfo.batch',
            status: '$status'
          },
          count: { $sum: 1 },
          students: { $addToSet: '$student' }
        }
      },
      {
        $project: {
          department: '$_id.department',
          batch: '$_id.batch',
          status: '$_id.status',
          count: 1,
          studentCount: { $size: '$students' },
          _id: 0
        }
      },
      {
        $sort: { department: 1, batch: -1, status: 1 }
      }
    ]);

    // Calculate totals
    const totals = await Application.aggregate([
      {
        $match: matchCriteria
      },
      {
        $lookup: {
          from: 'studentprofiles',
          localField: 'student',
          foreignField: '_id',
          as: 'studentInfo'
        }
      },
      {
        $unwind: '$studentInfo'
      },
      {
        $match: {
          ...(department && { 'studentInfo.academicInfo.department': department }),
          ...(batch && { 'studentInfo.academicInfo.batch': parseInt(batch) })
        }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        applications,
        totals,
        generatedAt: new Date(),
        filters: {
          startDate,
          endDate,
          department,
          batch
        }
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete user (soft delete)
// @route   DELETE /api/v1/admin/users/:id
// @access  Private (Admin only)
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    ).select('-password');

    if (!user) {
      return next(new ErrorResponse('User not found', 404));
    }

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    next(err);
  }
};