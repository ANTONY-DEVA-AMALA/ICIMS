const mongoose = require('mongoose');

const ApplicationSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'StudentProfile',
    required: true
  },
  opportunity: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Opportunity',
    required: true
  },
  status: {
    type: String,
    enum: ['Applied', 'Viewed', 'Shortlisted', 'Rejected', 'Hired'],
    default: 'Applied'
  },
  appliedAt: {
    type: Date,
    default: Date.now
  },
  statusUpdatedAt: Date,
  notes: {
    type: String,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  },
  resumeUrl: {
    type: String,
    required: true
  },
  coverLetter: String,
  interviewSchedule: {
    date: Date,
    time: String,
    mode: {
      type: String,
      enum: ['Online', 'Offline']
    },
    link: String,
    venue: String
  },
  feedback: {
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comments: String
  }
}, {
  timestamps: true
});

// Compound index to prevent duplicate applications
ApplicationSchema.index({ student: 1, opportunity: 1 }, { unique: true });

// Indexes for faster queries
ApplicationSchema.index({ student: 1 });
ApplicationSchema.index({ opportunity: 1 });
ApplicationSchema.index({ status: 1 });
ApplicationSchema.index({ appliedAt: -1 });

// Middleware to update statusUpdatedAt
ApplicationSchema.pre('save', function(next) {
  if (this.isModified('status')) {
    this.statusUpdatedAt = new Date();
  }
  next();
});

// Static method to update application counts in opportunity
ApplicationSchema.post('save', async function() {
  const Opportunity = mongoose.model('Opportunity');
  
  if (this.status === 'Shortlisted') {
    await Opportunity.findByIdAndUpdate(this.opportunity, {
      $inc: { shortlistedCount: 1 }
    });
  }
});

module.exports = mongoose.model('Application', ApplicationSchema);