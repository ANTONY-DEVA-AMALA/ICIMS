const mongoose = require('mongoose');

const CompanyProfileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  companyInfo: {
    name: {
      type: String,
      required: [true, 'Please provide company name'],
      unique: true
    },
    description: {
      type: String,
      required: [true, 'Please provide company description']
    },
    website: {
      type: String,
      match: [/^https?:\/\/.+/, 'Please provide a valid website URL']
    },
    logoUrl: String,
    industry: {
      type: String,
      required: [true, 'Please provide industry type'],
      enum: [
        'IT Services',
        'Software Product',
        'Hardware & Networking',
        'Finance',
        'Healthcare',
        'Education',
        'Manufacturing',
        'Retail',
        'Consulting',
        'Other'
      ]
    },
    size: {
      type: String,
      enum: ['Small (1-50)', 'Medium (51-200)', 'Large (201-500)', 'Enterprise (500+)'],
      required: true
    },
    foundedYear: Number,
    headquarters: String
  },
  contactPerson: {
    name: {
      type: String,
      required: [true, 'Please provide contact person name']
    },
    designation: {
      type: String,
      required: [true, 'Please provide designation']
    },
    email: {
      type: String,
      required: [true, 'Please provide contact email'],
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email'
      ]
    },
    phone: {
      type: String,
      match: [/^[0-9]{10}$/, 'Please provide a valid phone number']
    }
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  verifiedAt: Date,
  verificationNotes: String
}, {
  timestamps: true
});

// Indexes
CompanyProfileSchema.index({ 'companyInfo.name': 1 });
CompanyProfileSchema.index({ 'companyInfo.industry': 1 });
CompanyProfileSchema.index({ isVerified: 1 });

module.exports = mongoose.model('CompanyProfile', CompanyProfileSchema);