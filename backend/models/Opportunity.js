const mongoose = require('mongoose');

const OpportunitySchema = new mongoose.Schema({
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'CompanyProfile',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Please provide job title'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  type: {
    type: String,
    enum: ['Full-time', 'Internship', 'Part-time', 'Contract'],
    required: true
  },
  description: {
    type: String,
    required: [true, 'Please provide job description']
  },
  requirements: [{
    type: String,
    required: true
  }],
  responsibilities: [String],
  skillsRequired: [String],
  location: {
    type: String,
    required: [true, 'Please provide job location']
  },
  workMode: {
    type: String,
    enum: ['On-site', 'Remote', 'Hybrid'],
    default: 'On-site'
  },
  salary: {
    min: {
      type: Number,
      required: function() { return this.type !== 'Internship'; }
    },
    max: Number,
    currency: {
      type: String,
      default: 'INR'
    },
    isDisclosed: {
      type: Boolean,
      default: true
    }
  },
  stipend: {
    min: Number,
    max: Number,
    currency: {
      type: String,
      default: 'INR'
    }
  },
  duration: {
    type: Number, // in months
    required: function() { return this.type === 'Internship'; }
  },
  openings: {
    type: Number,
    required: true,
    min: 1
  },
  deadline: {
    type: Date,
    required: [true, 'Please provide application deadline']
  },
  status: {
    type: String,
    enum: ['Active', 'Expired', 'Closed', 'Draft'],
    default: 'Active'
  },
  eligibility: {
    minCGPA: {
      type: Number,
      min: 0,
      max: 10,
      default: 6.0
    },
    maxBacklogs: {
      type: Number,
      default: 0
    },
    allowedBatches: [Number],
    allowedDepartments: [String]
  },
  applicationCount: {
    type: Number,
    default: 0
  },
  shortlistedCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Indexes for faster queries
OpportunitySchema.index({ company: 1 });
OpportunitySchema.index({ type: 1 });
OpportunitySchema.index({ status: 1 });
OpportunitySchema.index({ deadline: 1 });
OpportunitySchema.index({ 'eligibility.minCGPA': 1 });
OpportunitySchema.index({ createdAt: -1 });

// Middleware to update status based on deadline
OpportunitySchema.pre('save', function(next) {
  if (this.deadline && new Date(this.deadline) < new Date() && this.status === 'Active') {
    this.status = 'Expired';
  }
  next();
});

// Static method to get opportunities by filters
OpportunitySchema.statics.getOpportunities = async function(filters = {}, page = 1, limit = 10) {
  const skip = (page - 1) * limit;
  
  // Build query
  let query = this.find(filters);
  
  // Select fields
  query = query.select('-__v');
  
  // Populate company info
  query = query.populate({
    path: 'company',
    select: 'companyInfo.name companyInfo.logoUrl companyInfo.industry'
  });
  
  // Pagination
  query = query.skip(skip).limit(limit).sort({ createdAt: -1 });
  
  // Execute query
  const opportunities = await query;
  
  // Get total count
  const total = await this.countDocuments(filters);
  
  return {
    opportunities,
    pagination: {
      total,
      page,
      pages: Math.ceil(total / limit),
      limit
    }
  };
};

module.exports = mongoose.model('Opportunity', OpportunitySchema);