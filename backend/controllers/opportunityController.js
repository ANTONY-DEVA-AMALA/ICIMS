const Opportunity = require('../models/Opportunity');
const Application = require('../models/Application');
const { ErrorResponse } = require('../middleware/error');

// @desc    Get all opportunities (public)
// @route   GET /api/v1/opportunities
// @access  Public
exports.getOpportunities = async (req, res, next) => {
  try {
    const {
      type,
      location,
      workMode,
      minSalary,
      maxSalary,
      company,
      page = 1,
      limit = 10,
      sort = '-createdAt'
    } = req.query;

    // Build filter
    const filter = {
      status: 'Active',
      deadline: { $gte: new Date() }
    };

    if (type) filter.type = type;
    if (location) filter.location = new RegExp(location, 'i');
    if (workMode) filter.workMode = workMode;
    if (minSalary || maxSalary) {
      filter['salary.min'] = {};
      if (minSalary) filter['salary.min'].$gte = parseInt(minSalary);
      if (maxSalary) filter['salary.min'].$lte = parseInt(maxSalary);
    }
    if (company) {
      filter.company = company;
    }

    // Execute query with pagination
    const opportunities = await Opportunity.getOpportunities(filter, parseInt(page), parseInt(limit));

    res.status(200).json({
      success: true,
      ...opportunities
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single opportunity
// @route   GET /api/v1/opportunities/:id
// @access  Public
exports.getOpportunity = async (req, res, next) => {
  try {
    const opportunity = await Opportunity.findById(req.params.id)
      .populate('company', 'companyInfo.name companyInfo.description companyInfo.logoUrl companyInfo.website companyInfo.industry');

    if (!opportunity) {
      return next(new ErrorResponse('Opportunity not found', 404));
    }

    // Don't show expired opportunities unless specifically requested
    if (opportunity.status === 'Expired' && !req.query.includeExpired) {
      return next(new ErrorResponse('This opportunity has expired', 400));
    }

    res.status(200).json({
      success: true,
      data: opportunity
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update opportunity
// @route   PUT /api/v1/opportunities/:id
// @access  Private (Company only)
exports.updateOpportunity = async (req, res, next) => {
  try {
    let opportunity = await Opportunity.findById(req.params.id);

    if (!opportunity) {
      return next(new ErrorResponse('Opportunity not found', 404));
    }

    // Check ownership
    const company = await CompanyProfile.findOne({ user: req.user.id });
    if (opportunity.company.toString() !== company._id.toString()) {
      return next(new ErrorResponse('Not authorized to update this opportunity', 403));
    }

    // Update opportunity
    opportunity = await Opportunity.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    res.status(200).json({
      success: true,
      data: opportunity
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete opportunity
// @route   DELETE /api/v1/opportunities/:id
// @access  Private (Company only)
exports.deleteOpportunity = async (req, res, next) => {
  try {
    const opportunity = await Opportunity.findById(req.params.id);

    if (!opportunity) {
      return next(new ErrorResponse('Opportunity not found', 404));
    }

    // Check ownership
    const company = await CompanyProfile.findOne({ user: req.user.id });
    if (opportunity.company.toString() !== company._id.toString()) {
      return next(new ErrorResponse('Not authorized to delete this opportunity', 403));
    }

    // Soft delete by changing status
    opportunity.status = 'Closed';
    await opportunity.save();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get opportunity statistics
// @route   GET /api/v1/opportunities/:id/stats
// @access  Private (Company only)
exports.getOpportunityStats = async (req, res, next) => {
  try {
    const opportunityId = req.params.id;

    // Check ownership
    const company = await CompanyProfile.findOne({ user: req.user.id });
    const opportunity = await Opportunity.findOne({
      _id: opportunityId,
      company: company._id
    });

    if (!opportunity) {
      return next(new ErrorResponse('Opportunity not found or unauthorized', 404));
    }

    // Get application statistics
    const stats = await Application.aggregate([
      {
        $match: { opportunity: opportunity._id }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get department-wise distribution
    const departmentStats = await Application.aggregate([
      {
        $match: { opportunity: opportunity._id }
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
        $group: {
          _id: '$studentInfo.academicInfo.department',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalApplications: opportunity.applicationCount,
        totalShortlisted: opportunity.shortlistedCount,
        statusDistribution: stats,
        departmentDistribution: departmentStats,
        remainingDays: Math.ceil((opportunity.deadline - new Date()) / (1000 * 60 * 60 * 24))
      }
    });
  } catch (err) {
    next(err);
  }
};