const { body, validationResult } = require('express-validator');

// Validation rules
const validationRules = {
  register: [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 }),
    body('role').isIn(['student', 'company', 'admin'])
  ],

  login: [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty()
  ],

  studentProfile: [
    body('personalInfo.name').notEmpty().trim(),
    body('personalInfo.phone').matches(/^[0-9]{10}$/),
    body('academicInfo.rollNo').notEmpty().trim(),
    body('academicInfo.department').isIn(['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL', 'MBA', 'MCA', 'OTHER']),
    body('academicInfo.batch').isInt({ min: 2000, max: new Date().getFullYear() + 4 }),
    body('academicInfo.cgpa').isFloat({ min: 0, max: 10 })
  ],

  companyProfile: [
    body('companyInfo.name').notEmpty().trim(),
    body('companyInfo.description').notEmpty().trim().isLength({ min: 10 }),
    body('companyInfo.industry').notEmpty(),
    body('companyInfo.size').isIn(['Small (1-50)', 'Medium (51-200)', 'Large (201-500)', 'Enterprise (500+)']),
    body('contactPerson.name').notEmpty().trim(),
    body('contactPerson.designation').notEmpty().trim(),
    body('contactPerson.email').isEmail().normalizeEmail()
  ],

  opportunity: [
    body('title').notEmpty().trim().isLength({ max: 100 }),
    body('type').isIn(['Full-time', 'Internship', 'Part-time', 'Contract']),
    body('description').notEmpty().trim().isLength({ min: 50 }),
    body('requirements').isArray({ min: 1 }),
    body('location').notEmpty().trim(),
    body('workMode').isIn(['On-site', 'Remote', 'Hybrid']),
    body('openings').isInt({ min: 1 }),
    body('deadline').isISO8601().toDate(),
    body('eligibility.minCGPA').optional().isFloat({ min: 0, max: 10 }),
    body('eligibility.maxBacklogs').optional().isInt({ min: 0 })
  ],

  applicationStatus: [
    body('status').isIn(['Applied', 'Viewed', 'Shortlisted', 'Rejected', 'Hired'])
  ]
};

// Validation middleware
const validate = (validations) => {
  return async (req, res, next) => {
    // Run all validations
    await Promise.all(validations.map(validation => validation.run(req)));

    // Check for errors
    const errors = validationResult(req);
    if (errors.isEmpty()) {
      return next();
    }

    // Format errors
    const formattedErrors = errors.array().map(err => ({
      field: err.param,
      message: err.msg
    }));

    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      errors: formattedErrors
    });
  };
};

module.exports = { validationRules, validate };