const Application = require('../models/Application');
const Opportunity = require('../models/Opportunity');
const StudentProfile = require('../models/StudentProfile');
const { ErrorResponse } = require('../middleware/error');

// @desc    Get application by ID
// @route   GET /api/v1/applications/:id
// @access  Private (Student/Company/Admin)
exports.getApplication = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate({
        path: 'student',
        select: 'personalInfo academicInfo skills resumeUrl',
        populate: {
          path: 'user',
          select: 'email'
        }
      })
      .populate({
        path: 'opportunity',
        select: 'title type company location',
        populate: {
          path: 'company',
          select: 'companyInfo.name companyInfo.logoUrl'
        }
      });

    if (!application) {
      return next(new ErrorResponse('Application not found', 404));
    }

    // Check authorization
    const isAuthorized = await checkApplicationAuthorization(req.user, application);
    if (!isAuthorized) {
      return next(new ErrorResponse('Not authorized to view this application', 403));
    }

    res.status(200).json({
      success: true,
      data: application
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Withdraw application
// @route   DELETE /api/v1/applications/:id
// @access  Private (Student only)
exports.withdrawApplication = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id);

    if (!application) {
      return next(new ErrorResponse('Application not found', 404));
    }

    // Check if student owns this application
    const studentProfile = await StudentProfile.findOne({ user: req.user.id });
    if (application.student.toString() !== studentProfile._id.toString()) {
      return next(new ErrorResponse('Not authorized to withdraw this application', 403));
    }

    // Check if application can be withdrawn
    if (application.status !== 'Applied' && application.status !== 'Viewed') {
      return next(new ErrorResponse('Cannot withdraw application at this stage', 400));
    }

    await application.remove();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Add feedback to application
// @route   POST /api/v1/applications/:id/feedback
// @access  Private (Company only)
exports.addFeedback = async (req, res, next) => {
  try {
    const { rating, comments } = req.body;

    const application = await Application.findById(req.params.id)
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

    // Check if application is in final stage
    if (!['Shortlisted', 'Rejected', 'Hired'].includes(application.status)) {
      return next(new ErrorResponse('Can only add feedback for final stage applications', 400));
    }

    application.feedback = {
      rating,
      comments
    };

    await application.save();

    res.status(200).json({
      success: true,
      data: application
    });
  } catch (err) {
    next(err);
  }
};

// Helper function to check application authorization
const checkApplicationAuthorization = async (user, application) => {
  // Admin can see everything
  if (user.role === 'admin') return true;

  // Student can see their own applications
  if (user.role === 'student') {
    const studentProfile = await StudentProfile.findOne({ user: user.id });
    return studentProfile && application.student.toString() === studentProfile._id.toString();
  }

  // Company can see applications for their opportunities
  if (user.role === 'company') {
    const companyProfile = await CompanyProfile.findOne({ user: user.id });
    if (!companyProfile) return false;
    
    const opportunity = await Opportunity.findById(application.opportunity);
    return opportunity && opportunity.company.toString() === companyProfile._id.toString();
  }

  return false;
};