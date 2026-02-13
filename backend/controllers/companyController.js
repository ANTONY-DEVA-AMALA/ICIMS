const CompanyProfile = require('../models/CompanyProfile');
const Opportunity = require('../models/Opportunity');
const Application = require('../models/Application');
const StudentProfile = require('../models/StudentProfile');
const { ErrorResponse } = require('../middleware/error');
const { uploadToCloudinary } = require('../config/cloudinary');

// @desc    Get company profile
// @route   GET /api/v1/companies/profile
// @access  Private (Company only)
exports.getProfile = async (req, res, next) => {
  try {
    const profile = await CompanyProfile.findOne({ user: req.user.id })
      .populate('user', 'email role isVerified')
      .populate('verifiedBy', 'email');

    if (!profile) {
      return next(new ErrorResponse('Company profile not found', 404));
    }

    res.status(200).json({
      success: true,
      data: profile
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update company profile
// @route   PUT /api/v1/companies/profile
// @access  Private (Company only)
exports.updateProfile = async (req, res, next) => {
  try {
    const profile = await CompanyProfile.findOneAndUpdate(
      { user: req.user.id },
      req.body,
      {
        new: true,
        runValidators: true
      }
    ).populate('user', 'email role isVerified');

    if (!profile) {
      return next(new ErrorResponse('Company profile not found', 404));
    }

    res.status(200).json({
      success: true,
      data: profile
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Upload company logo
// @route   POST /api/v1/companies/logo
// @access  Private (Company only)
exports.uploadLogo = async (req, res, next) => {
  try {
    if (!req.file) {
      return next(new ErrorResponse('Please upload a file', 400));
    }

    // Upload to Cloudinary
    const logoUrl = await uploadToCloudinary(req.file, 'icims/logos');

    // Update company profile
    const profile = await CompanyProfile.findOneAndUpdate(
      { user: req.user.id },
      { 'companyInfo.logoUrl': logoUrl },
      { new: true }
    );

    res.status(200).json({
      success: true,
      data: logoUrl
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create opportunity
// @route   POST /api/v1/companies/opportunities
// @access  Private (Company only, verified)
exports.createOpportunity = async (req, res, next) => {
  try {
    // Check if company is verified
    const company = await CompanyProfile.findOne({ user: req.user.id });
    
    if (!company) {
      return next(new ErrorResponse('Company profile not found', 404));
    }

    if (!company.isVerified) {
      return next(new ErrorResponse('Company must be verified to post opportunities', 403));
    }

    // Add company ID to request body
    req.body.company = company._id;

    const opportunity = await Opportunity.create(req.body);

    res.status(201).json({
      success: true,
      data: opportunity
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get company opportunities
// @route   GET /api/v1/companies/opportunities
// @access  Private (Company only)
exports.getOpportunities = async (req, res, next) => {
  try {
    const company = await CompanyProfile.findOne({ user: req.user.id });
    
    if (!company) {
      return next(new ErrorResponse('Company profile not found', 404));
    }

    const opportunities = await Opportunity.find({ company: company._id })
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: opportunities.length,
      data: opportunities
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get applications for opportunity
// @route   GET /api/v1/companies/opportunities/:id/applications
// @access  Private (Company only)
exports.getApplications = async (req, res, next) => {
  try {
    const opportunityId = req.params.id;

    // Verify company owns this opportunity
    const company = await CompanyProfile.findOne({ user: req.user.id });
    const opportunity = await Opportunity.findOne({
      _id: opportunityId,
      company: company._id
    });

    if (!opportunity) {
      return next(new ErrorResponse('Opportunity not found or unauthorized', 404));
    }

    const applications = await Application.find({ opportunity: opportunityId })
      .populate({
        path: 'student',
        select: 'personalInfo academicInfo skills resumeUrl',
        populate: {
          path: 'user',
          select: 'email'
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

// @desc    Update application status
// @route   PUT /api/v1/companies/applications/:id/status
// @access  Private (Company only)
exports.updateApplicationStatus = async (req, res, next) => {
  try {
    const { status, notes } = req.body;
    const applicationId = req.params.id;

    // Find application and verify company ownership
    const application = await Application.findById(applicationId)
      .populate({
        path: 'opportunity',
        populate: {
          path: 'company',
          match: { user: req.user.id }
        }
      });

    if (!application || !application.opportunity || !application.opportunity.company) {
      return next(new ErrorResponse('Application not found or unauthorized', 404));
    }

    // Update application
    application.status = status;
    if (notes) application.notes = notes;
    await application.save();

    // Populate student info for response
    await application.populate({
      path: 'student',
      select: 'personalInfo academicInfo',
      populate: {
        path: 'user',
        select: 'email'
      }
    });

    res.status(200).json({
      success: true,
      data: application
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Schedule interview
// @route   POST /api/v1/companies/applications/:id/schedule-interview
// @access  Private (Company only)
exports.scheduleInterview = async (req, res, next) => {
  try {
    const { date, time, mode, link, venue } = req.body;
    const applicationId = req.params.id;

    // Find application and verify company ownership
    const application = await Application.findById(applicationId)
      .populate({
        path: 'opportunity',
        populate: {
          path: 'company',
          match: { user: req.user.id }
        }
      });

    if (!application || !application.opportunity || !application.opportunity.company) {
      return next(new ErrorResponse('Application not found or unauthorized', 404));
    }

    // Update application with interview details
    application.interviewSchedule = {
      date: new Date(date),
      time,
      mode,
      link,
      venue
    };

    // Update status to shortlisted if not already
    if (application.status === 'Applied' || application.status === 'Viewed') {
      application.status = 'Shortlisted';
    }

    await application.save();

    res.status(200).json({
      success: true,
      data: application
    });
  } catch (err) {
    next(err);
  }
};