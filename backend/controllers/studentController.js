const StudentProfile = require('../models/StudentProfile');
const Application = require('../models/Application');
const Opportunity = require('../models/Opportunity');
const CompanyProfile = require('../models/CompanyProfile');
const { ErrorResponse } = require('../middleware/error');

// @desc    Get student profile
// @route   GET /api/v1/students/profile
// @access  Private (Student only)
exports.getProfile = async (req, res, next) => {
  try {
    const profile = await StudentProfile.findOne({ user: req.user.id })
      .populate('user', 'email role isVerified');

    if (!profile) {
      return next(new ErrorResponse('Profile not found', 404));
    }

    res.status(200).json({
      success: true,
      data: profile
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create or update student profile
// @route   PUT /api/v1/students/profile
// @access  Private (Student only)
exports.updateProfile = async (req, res, next) => {
  try {
    let profile = await StudentProfile.findOne({ user: req.user.id });

    if (!profile) {
      profile = await StudentProfile.create({
        user: req.user.id,
        ...req.body
      });
    } else {
      profile = await StudentProfile.findOneAndUpdate(
        { user: req.user.id },
        req.body,
        {
          new: true,
          runValidators: true
        }
      );
    }

    res.status(200).json({
      success: true,
      data: profile
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Upload resume
// @route   POST /api/v1/students/resume
// @access  Private (Student only)
exports.uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return next(new ErrorResponse('Please upload a file', 400));
    }

    const profile = await StudentProfile.findOneAndUpdate(
      { user: req.user.id },
      { resumeUrl: req.file.path },
      { new: true }
    );

    res.status(200).json({
      success: true,
      data: profile.resumeUrl
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get student applications
// @route   GET /api/v1/students/applications
// @access  Private (Student only)
exports.getApplications = async (req, res, next) => {
  try {
    const studentProfile = await StudentProfile.findOne({ user: req.user.id });
    
    if (!studentProfile) {
      return next(new ErrorResponse('Student profile not found', 404));
    }

    const applications = await Application.find({ student: studentProfile._id })
      .populate({
        path: 'opportunity',
        select: 'title type company location salary stipend deadline status workMode skillsRequired',
        populate: {
          path: 'company',
          select: 'companyInfo.name companyInfo.logoUrl companyInfo.industry'
        }
      })
      .sort('-appliedAt');

    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get eligible opportunities - FIXED VERSION
// @route   GET /api/v1/students/opportunities
// @access  Private (Student only)
exports.getOpportunities = async (req, res, next) => {
  try {
    console.log('🔍 Fetching opportunities for student:', req.user.id);
    
    // Get student profile
    const studentProfile = await StudentProfile.findOne({ user: req.user.id });
    
    if (!studentProfile) {
      console.log('❌ Student profile not found');
      return next(new ErrorResponse('Please complete your profile first', 400));
    }

    console.log('✅ Student profile found:', studentProfile.academicInfo);

    // ✅ FIXED: Simplified filters - Show ALL active opportunities
    const filters = {
      status: 'Active',
      deadline: { $gte: new Date() }
    };

    // Get page and limit from query params
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // ✅ FIXED: Don't filter by eligibility initially - show all jobs
    let opportunities = await Opportunity.find(filters)
      .populate({
        path: 'company',
        select: 'companyInfo.name companyInfo.logoUrl companyInfo.industry'
      })
      .skip(skip)
      .limit(limit)
      .sort('-createdAt');

    console.log(`📊 Found ${opportunities.length} opportunities`);

    // Check which opportunities the student has already applied to
    const appliedOpportunities = await Application.find({
      student: studentProfile._id,
      opportunity: { $in: opportunities.map(o => o._id) }
    }).select('opportunity');

    const appliedIds = appliedOpportunities.map(app => app.opportunity.toString());

    // Add applied flag to opportunities
    const opportunitiesWithStatus = opportunities.map(opp => ({
      ...opp.toObject(),
      applied: appliedIds.includes(opp._id.toString())
    }));

    const total = await Opportunity.countDocuments(filters);

    res.status(200).json({
      success: true,
      count: opportunities.length,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
        limit
      },
      opportunities: opportunitiesWithStatus
    });
    
  } catch (err) {
    console.error('❌ Error in getOpportunities:', err);
    next(err);
  }
};

// @desc    Get recommended opportunities for student
// @route   GET /api/v1/students/recommendations
// @access  Private (Student only)
exports.getRecommendations = async (req, res, next) => {
  try {
    console.log('🔍 Fetching recommendations for student:', req.user.id);
    
    const studentProfile = await StudentProfile.findOne({ user: req.user.id });
    
    if (!studentProfile) {
      return next(new ErrorResponse('Student profile not found', 404));
    }

    // ✅ FIXED: Simplified recommendations - Get latest 4 active opportunities
    const filters = {
      status: 'Active',
      deadline: { $gte: new Date() }
    };

    const opportunities = await Opportunity.find(filters)
      .populate({
        path: 'company',
        select: 'companyInfo.name companyInfo.logoUrl companyInfo.industry'
      })
      .limit(4)
      .sort('-createdAt');

    console.log(`📊 Found ${opportunities.length} recommended opportunities`);

    // Check applied status
    const appliedOpportunities = await Application.find({
      student: studentProfile._id,
      opportunity: { $in: opportunities.map(o => o._id) }
    }).select('opportunity');

    const appliedIds = appliedOpportunities.map(app => app.opportunity.toString());

    const opportunitiesWithStatus = opportunities.map(opp => ({
      ...opp.toObject(),
      applied: appliedIds.includes(opp._id.toString())
    }));

    res.status(200).json({
      success: true,
      count: opportunities.length,
      data: opportunitiesWithStatus
    });
    
  } catch (err) {
    console.error('❌ Error in getRecommendations:', err);
    next(err);
  }
};

// @desc    Apply for opportunity
// @route   POST /api/v1/students/opportunities/:id/apply
// @access  Private (Student only)
exports.applyForOpportunity = async (req, res, next) => {
  try {
    const opportunityId = req.params.id;
    
    // Get student profile
    const studentProfile = await StudentProfile.findOne({ user: req.user.id });
    
    if (!studentProfile) {
      return next(new ErrorResponse('Student profile not found', 404));
    }

    // Check if opportunity exists and is active
    const opportunity = await Opportunity.findById(opportunityId);
    
    if (!opportunity) {
      return next(new ErrorResponse('Opportunity not found', 404));
    }

    if (opportunity.status !== 'Active') {
      return next(new ErrorResponse('This opportunity is no longer active', 400));
    }

    if (opportunity.deadline < new Date()) {
      return next(new ErrorResponse('Application deadline has passed', 400));
    }

    // Check if already applied
    const existingApplication = await Application.findOne({
      student: studentProfile._id,
      opportunity: opportunityId
    });

    if (existingApplication) {
      return next(new ErrorResponse('Already applied for this opportunity', 400));
    }

    // Create application
    const application = await Application.create({
      student: studentProfile._id,
      opportunity: opportunityId,
      resumeUrl: studentProfile.resumeUrl,
      coverLetter: req.body.coverLetter || ''
    });

    // Increment application count
    await Opportunity.findByIdAndUpdate(opportunityId, {
      $inc: { applicationCount: 1 }
    });

    res.status(201).json({
      success: true,
      data: application
    });
    
  } catch (err) {
    console.error('❌ Error in applyForOpportunity:', err);
    next(err);
  }
};