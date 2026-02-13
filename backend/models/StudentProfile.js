const mongoose = require('mongoose');

const StudentProfileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  personalInfo: {
    name: {
      type: String,
      required: [true, 'Please provide your full name']
    },
    phone: {
      type: String,
      required: [true, 'Please provide your phone number'],
      match: [/^[0-9]{10}$/, 'Please provide a valid phone number']
    },
    address: {
      type: String,
      required: [true, 'Please provide your address']
    },
    dateOfBirth: Date,
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other']
    }
  },
  academicInfo: {
    rollNo: {
      type: String,
      required: [true, 'Please provide your roll number'],
      unique: true
    },
    department: {
      type: String,
      required: [true, 'Please provide your department'],
      enum: ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL', 'MBA', 'MCA', 'OTHER']
    },
    batch: {
      type: Number,
      required: [true, 'Please provide your batch year'],
      min: 2000,
      max: new Date().getFullYear() + 4
    },
    cgpa: {
      type: Number,
      min: 0,
      max: 10,
      required: [true, 'Please provide your CGPA']
    },
    backlogs: {
      type: Number,
      default: 0,
      min: 0
    },
    currentSemester: {
      type: Number,
      min: 1,
      max: 8
    }
  },
  skills: [{
    name: String,
    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert']
    }
  }],
  resumeUrl: {
    type: String,
    match: [/^https?:\/\/.*\.(pdf|doc|docx)$/i, 'Please provide a valid resume URL']
  },
  projects: [{
    title: {
      type: String,
      required: true
    },
    description: String,
    technologies: [String],
    githubUrl: String,
    duration: {
      start: Date,
      end: Date
    }
  }],
  certifications: [{
    name: String,
    issuer: String,
    issuedDate: Date,
    credentialId: String,
    credentialUrl: String
  }],
  achievements: [{
    title: String,
    description: String,
    date: Date,
    issuedBy: String
  }],
  socialLinks: {
    linkedin: String,
    github: String,
    portfolio: String
  },
  isProfileComplete: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes for faster queries
StudentProfileSchema.index({ 'academicInfo.rollNo': 1 });
StudentProfileSchema.index({ 'academicInfo.department': 1 });
StudentProfileSchema.index({ 'academicInfo.batch': 1 });
StudentProfileSchema.index({ 'academicInfo.cgpa': 1 });

module.exports = mongoose.model('StudentProfile', StudentProfileSchema);