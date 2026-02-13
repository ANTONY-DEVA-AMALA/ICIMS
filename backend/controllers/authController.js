const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const CompanyProfile = require('../models/CompanyProfile');
const { ErrorResponse } = require('../middleware/error');
const sendEmail = require('../utils/sendEmail');
const crypto = require('crypto');

// @desc    Register user
// @route   POST /api/v1/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    const { email, password, role, ...profileData } = req.body;

    console.log('📝 Registration attempt:', { email, role });

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(new ErrorResponse('Email already registered', 400));
    }

    // Create user
    const user = await User.create({
      email,
      password,
      role
    });

    console.log('✅ User created:', user._id);

    // Create role-specific profile
    if (role === 'student') {
      const studentProfile = await StudentProfile.create({
        user: user._id,
        personalInfo: profileData.personalInfo || {
          name: profileData.name || '',
          phone: profileData.phone || '',
          address: profileData.address || ''
        },
        academicInfo: profileData.academicInfo || {
          rollNo: profileData.rollNo || '',
          department: profileData.department || '',
          batch: profileData.batch || new Date().getFullYear(),
          cgpa: profileData.cgpa || 0,
          backlogs: profileData.backlogs || 0
        },
        skills: profileData.skills || [],
        isProfileComplete: false
      });
      
      console.log('✅ Student profile created:', studentProfile._id);
      
      // Update user with profile completion status
      user.profileCompleted = true;
      await user.save();
      
    } else if (role === 'company') {
      const companyProfile = await CompanyProfile.create({
        user: user._id,
        companyInfo: profileData.companyInfo || {
          name: profileData.companyName || '',
          description: profileData.description || '',
          website: profileData.website || '',
          industry: profileData.industry || '',
          size: profileData.size || 'Small (1-50)'
        },
        contactPerson: profileData.contactPerson || {
          name: profileData.contactName || '',
          designation: profileData.contactDesignation || '',
          email: profileData.contactEmail || email,
          phone: profileData.contactPhone || ''
        },
        isVerified: false
      });
      
      console.log('✅ Company profile created:', companyProfile._id);
      
      // Update user with profile completion status
      user.profileCompleted = true;
      await user.save();
    }

    // Send token response
    sendTokenResponse(user, 201, res);
    
  } catch (err) {
    console.error('❌ Registration error:', err);
    next(err);
  }
};

// @desc    Login user
// @route   POST /api/v1/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    console.log('🔐 Login attempt:', { email });

    // Validate email & password
    if (!email || !password) {
      return next(new ErrorResponse('Please provide email and password', 400));
    }

    // Check for user
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      console.log('❌ User not found:', email);
      return next(new ErrorResponse('Invalid credentials', 401));
    }

    // Check if user is active
    if (!user.isActive) {
      return next(new ErrorResponse('Account is deactivated', 403));
    }

    // Check password
    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      console.log('❌ Invalid password for:', email);
      return next(new ErrorResponse('Invalid credentials', 401));
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    console.log('✅ Login successful:', email);

    // Send token response
    sendTokenResponse(user, 200, res);
    
  } catch (err) {
    console.error('❌ Login error:', err);
    next(err);
  }
};

// @desc    Get current logged in user
// @route   GET /api/v1/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
  try {
    console.log('👤 Getting profile for user:', req.user.id, 'Role:', req.user.role);

    const user = await User.findById(req.user.id);

    if (!user) {
      return next(new ErrorResponse('User not found', 404));
    }

    // Get role-specific profile
    let profile = null;
    
    if (req.user.role === 'student') {
      profile = await StudentProfile.findOne({ user: req.user.id });
      if (!profile) {
        console.log('⚠️ Student profile not found, creating default...');
        // Create default profile if doesn't exist
        profile = await StudentProfile.create({
          user: req.user.id,
          personalInfo: { name: '', phone: '', address: '' },
          academicInfo: { 
            rollNo: '', 
            department: '', 
            batch: new Date().getFullYear(), 
            cgpa: 0, 
            backlogs: 0 
          },
          skills: []
        });
        console.log('✅ Default student profile created');
      }
      
    } else if (req.user.role === 'company') {
      profile = await CompanyProfile.findOne({ user: req.user.id });
      if (!profile) {
        console.log('⚠️ Company profile not found, creating default...');
        // Create default profile if doesn't exist
        profile = await CompanyProfile.create({
          user: req.user.id,
          companyInfo: { 
            name: '', 
            description: '', 
            website: '', 
            industry: '', 
            size: 'Small (1-50)' 
          },
          contactPerson: { 
            name: '', 
            designation: '', 
            email: user.email, 
            phone: '' 
          },
          isVerified: false
        });
        console.log('✅ Default company profile created');
      }
      
    } else if (req.user.role === 'admin') {
      profile = { 
        ...user.toObject(), 
        role: 'admin' 
      };
    }

    res.status(200).json({
      success: true,
      data: profile
    });
    
  } catch (err) {
    console.error('❌ GetMe error:', err);
    next(err);
  }
};

// @desc    Update user details
// @route   PUT /api/v1/auth/updatedetails
// @access  Private
exports.updateDetails = async (req, res, next) => {
  try {
    const fieldsToUpdate = {
      email: req.body.email
    };

    const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update password
// @route   PUT /api/v1/auth/updatepassword
// @access  Private
exports.updatePassword = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('+password');

    // Check current password
    if (!(await user.matchPassword(req.body.currentPassword))) {
      return next(new ErrorResponse('Password is incorrect', 401));
    }

    user.password = req.body.newPassword;
    await user.save();

    sendTokenResponse(user, 200, res);
  } catch (err) {
    next(err);
  }
};

// @desc    Forgot password
// @route   POST /api/v1/auth/forgotpassword
// @access  Public
exports.forgotPassword = async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email });

    if (!user) {
      return next(new ErrorResponse('There is no user with that email', 404));
    }

    // Get reset token
    const resetToken = user.getResetPasswordToken();

    await user.save({ validateBeforeSave: false });

    // Create reset URL
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

    const message = `You are receiving this email because you (or someone else) has requested the reset of a password. Please click the link to reset your password: \n\n ${resetUrl}`;

    try {
      await sendEmail({
        email: user.email,
        subject: 'Password reset token',
        message
      });

      res.status(200).json({ success: true, data: 'Email sent' });
    } catch (err) {
      console.log(err);
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;

      await user.save({ validateBeforeSave: false });

      return next(new ErrorResponse('Email could not be sent', 500));
    }
  } catch (err) {
    next(err);
  }
};

// @desc    Reset password
// @route   PUT /api/v1/auth/resetpassword/:resettoken
// @access  Public
exports.resetPassword = async (req, res, next) => {
  try {
    // Get hashed token
    const resetPasswordToken = crypto
      .createHash('sha256')
      .update(req.params.resettoken)
      .digest('hex');

    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() }
    });

    if (!user) {
      return next(new ErrorResponse('Invalid token', 400));
    }

    // Set new password
    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    sendTokenResponse(user, 200, res);
  } catch (err) {
    next(err);
  }
};

// @desc    Logout user / clear cookie
// @route   GET /api/v1/auth/logout
// @access  Private
exports.logout = async (req, res, next) => {
  try {
    res.cookie('token', 'none', {
      expires: new Date(Date.now() + 10 * 1000),
      httpOnly: true
    });

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    next(err);
  }
};

// Get token from model, create cookie and send response
const sendTokenResponse = (user, statusCode, res) => {
  // Create token
  const token = user.getSignedJwtToken();

  const options = {
    expires: new Date(
      Date.now() + process.env.JWT_COOKIE_EXPIRE * 24 * 60 * 60 * 1000
    ),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production'
  };

  res
    .status(statusCode)
    .cookie('token', token, options)
    .json({
      success: true,
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified
      }
    });
};