// const mongoose = require('mongoose');
// const bcrypt = require('bcryptjs');
// const connectDB = require('./config/database');
// require('dotenv').config();

// // Import Models
// const User = require('./models/User');
// const StudentProfile = require('./models/StudentProfile');
// const CompanyProfile = require('./models/CompanyProfile');
// const Opportunity = require('./models/Opportunity');
// const Application = require('./models/Application');

// const seedDatabase = async () => {
//   try {
//     await connectDB();
//     console.log('📦 Connected to MongoDB');

//     // Clear existing data
//     console.log('🧹 Clearing existing data...');
//     await User.deleteMany({});
//     await StudentProfile.deleteMany({});
//     await CompanyProfile.deleteMany({});
//     await Opportunity.deleteMany({});
//     await Application.deleteMany({});
//     console.log('✅ Database cleared');

//     // ============================================
//     // 1. CREATE ADMIN
//     // ============================================
//     console.log('\n👑 Creating Admin...');
//     const admin = await User.create({
//       email: 'admin@icims.com',
//       password: await bcrypt.hash('admin123', 10),
//       role: 'admin',
//       isVerified: true,
//       isActive: true,
//       profileCompleted: true
//     });
//     console.log('✅ Admin created');

//     // ============================================
//     // 2. CREATE COMPANIES
//     // ============================================
//     console.log('\n🏢 Creating Companies...');
    
//     const companies = [
//       {
//         email: 'hr@google.com',
//         password: await bcrypt.hash('Company@123', 10),
//         role: 'company',
//         isVerified: true,
//         isActive: true,
//         profileCompleted: true
//       },
//       {
//         email: 'careers@microsoft.com',
//         password: await bcrypt.hash('Company@123', 10),
//         role: 'company',
//         isVerified: true,
//         isActive: true,
//         profileCompleted: true
//       },
//       {
//         email: 'jobs@amazon.com',
//         password: await bcrypt.hash('Company@123', 10),
//         role: 'company',
//         isVerified: true,
//         isActive: true,
//         profileCompleted: true
//       },
//       {
//         email: 'hr@tcs.com',
//         password: await bcrypt.hash('Company@123', 10),
//         role: 'company',
//         isVerified: true,
//         isActive: true,
//         profileCompleted: true
//       },
//       {
//         email: 'careers@infosys.com',
//         password: await bcrypt.hash('Company@123', 10),
//         role: 'company',
//         isVerified: true,
//         isActive: true,
//         profileCompleted: true
//       }
//     ];

//     const createdCompanies = await User.insertMany(companies);
//     console.log(`✅ Created ${createdCompanies.length} companies`);

//     // ============================================
//     // 3. CREATE COMPANY PROFILES
//     // ============================================
//     console.log('\n📋 Creating Company Profiles...');
    
//     const companyProfiles = [
//       {
//         user: createdCompanies[0]._id,
//         companyInfo: {
//           name: 'Google India',
//           description: 'Google is an American multinational technology company specializing in Internet-related services and products.',
//           website: 'https://careers.google.com',
//           logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg',
//           industry: 'IT Services',
//           size: 'Enterprise (500+)',
//           foundedYear: 1998,
//           headquarters: 'Bangalore'
//         },
//         contactPerson: {
//           name: 'Priya Sharma',
//           designation: 'HR Director',
//           email: 'priya.sharma@google.com',
//           phone: '9876543210'
//         },
//         isVerified: true,
//         verifiedAt: new Date()
//       },
//       {
//         user: createdCompanies[1]._id,
//         companyInfo: {
//           name: 'Microsoft India',
//           description: 'Microsoft enables digital transformation for the era of an intelligent cloud and an intelligent edge.',
//           website: 'https://careers.microsoft.com',
//           logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg',
//           industry: 'Software Product',
//           size: 'Enterprise (500+)',
//           foundedYear: 1975,
//           headquarters: 'Hyderabad'
//         },
//         contactPerson: {
//           name: 'Rajesh Kumar',
//           designation: 'Talent Acquisition Lead',
//           email: 'rajesh.kumar@microsoft.com',
//           phone: '9988776655'
//         },
//         isVerified: true,
//         verifiedAt: new Date()
//       },
//       {
//         user: createdCompanies[2]._id,
//         companyInfo: {
//           name: 'Amazon India',
//           description: 'Amazon is guided by four principles: customer obsession rather than competitor focus, passion for invention, commitment to operational excellence, and long-term thinking.',
//           website: 'https://amazon.jobs',
//           logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg',
//           industry: 'IT Services',
//           size: 'Enterprise (500+)',
//           foundedYear: 1994,
//           headquarters: 'Bangalore'
//         },
//         contactPerson: {
//           name: 'Sneha Reddy',
//           designation: 'HR Manager',
//           email: 'sneha.reddy@amazon.com',
//           phone: '9876543211'
//         },
//         isVerified: true,
//         verifiedAt: new Date()
//       },
//       {
//         user: createdCompanies[3]._id,
//         companyInfo: {
//           name: 'Tata Consultancy Services',
//           description: 'TCS is an Indian multinational information technology services and consulting company.',
//           website: 'https://www.tcs.com/careers',
//           logoUrl: 'https://upload.wikimedia.org/wikipedia/en/b/b1/Tata_Consultancy_Services_Logo.svg',
//           industry: 'IT Services',
//           size: 'Enterprise (500+)',
//           foundedYear: 1968,
//           headquarters: 'Mumbai'
//         },
//         contactPerson: {
//           name: 'Venkat Iyer',
//           designation: 'Campus Recruitment Head',
//           email: 'venkat.iyer@tcs.com',
//           phone: '9876543212'
//         },
//         isVerified: true,
//         verifiedAt: new Date()
//       },
//       {
//         user: createdCompanies[4]._id,
//         companyInfo: {
//           name: 'Infosys Limited',
//           description: 'Infosys is a global leader in next-generation digital services and consulting.',
//           website: 'https://www.infosys.com/careers',
//           logoUrl: 'https://upload.wikimedia.org/wikipedia/en/9/95/Infosys_logo.svg',
//           industry: 'IT Services',
//           size: 'Enterprise (500+)',
//           foundedYear: 1981,
//           headquarters: 'Bangalore'
//         },
//         contactPerson: {
//           name: 'Lakshmi Nair',
//           designation: 'HR Director',
//           email: 'lakshmi.nair@infosys.com',
//           phone: '9876543213'
//         },
//         isVerified: true,
//         verifiedAt: new Date()
//       }
//     ];

//     const createdCompanyProfiles = await CompanyProfile.insertMany(companyProfiles);
//     console.log(`✅ Created ${createdCompanyProfiles.length} company profiles`);

//     // ============================================
//     // 4. CREATE STUDENTS (20)
//     // ============================================
//     console.log('\n👨‍🎓 Creating Students...');
    
//     const students = [];
//     const studentNames = [
//       'Rahul Sharma', 'Priya Patel', 'Amit Kumar', 'Sneha Reddy', 'Vikram Singh',
//       'Anjali Gupta', 'Rajesh Nair', 'Divya Venkat', 'Arjun Menon', 'Kavya Iyer',
//       'Suresh Babu', 'Meera Krishnan', 'Deepak Choudhary', 'Nisha Jain', 'Sanjay Das',
//       'Pooja Malhotra', 'Akash Sharma', 'Riya Kapoor', 'Manish Singh', 'Neha Tiwari'
//     ];

//     for (let i = 0; i < 20; i++) {
//       students.push({
//         email: `student${i + 1}@college.edu`,
//         password: await bcrypt.hash('Student@123', 10),
//         role: 'student',
//         isVerified: true,
//         isActive: true,
//         profileCompleted: true
//       });
//     }

//     const createdStudents = await User.insertMany(students);
//     console.log(`✅ Created ${createdStudents.length} students`);

//     // ============================================
//     // 5. CREATE STUDENT PROFILES
//     // ============================================
//     console.log('\n📋 Creating Student Profiles...');
    
//     const departments = ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL'];
//     const studentProfiles = [];

//     for (let i = 0; i < createdStudents.length; i++) {
//       const dept = departments[Math.floor(Math.random() * departments.length)];
//       const batch = [2025, 2026, 2027][Math.floor(Math.random() * 3)];
      
//       studentProfiles.push({
//         user: createdStudents[i]._id,
//         personalInfo: {
//           name: studentNames[i],
//           phone: `9${Math.floor(Math.random() * 1000000000).toString().padStart(9, '0')}`,
//           address: `${Math.floor(Math.random() * 100) + 1} College Road, ${['Chennai', 'Bangalore', 'Hyderabad'][Math.floor(Math.random() * 3)]}`,
//         },
//         academicInfo: {
//           rollNo: `${dept}${batch}${(i + 1).toString().padStart(3, '0')}`,
//           department: dept,
//           batch: batch,
//           cgpa: (Math.random() * 2 + 7).toFixed(2),
//           backlogs: Math.floor(Math.random() * 3),
//         },
//         skills: [
//           'JavaScript', 'React', 'Node.js', 'Python', 'Java', 'MongoDB', 'SQL'
//         ].slice(0, Math.floor(Math.random() * 4) + 3).map(skill => ({ name: skill, level: 'Intermediate' })),
//         resumeUrl: `https://example.com/resume/student${i + 1}.pdf`,
//         isProfileComplete: true
//       });
//     }

//     const createdStudentProfiles = await StudentProfile.insertMany(studentProfiles);
//     console.log(`✅ Created ${createdStudentProfiles.length} student profiles`);

//     // ============================================
//     // 6. CREATE OPPORTUNITIES (30)
//     // ============================================
//     console.log('\n💼 Creating Job Opportunities...');

//     const jobTitles = [
//       'Software Engineer', 'Frontend Developer', 'Backend Developer', 'Full Stack Developer',
//       'DevOps Engineer', 'Data Scientist', 'Machine Learning Engineer', 'Cloud Architect',
//       'UI/UX Designer', 'Product Manager', 'QA Engineer', 'iOS Developer',
//       'Android Developer', 'Systems Engineer', 'Network Engineer', 'Security Analyst'
//     ];

//     const locations = ['Bangalore', 'Hyderabad', 'Chennai', 'Pune', 'Mumbai', 'Delhi', 'Remote'];
//     const skills = ['JavaScript', 'React', 'Node.js', 'Python', 'Java', 'AWS', 'Docker', 'MongoDB', 'SQL', 'TypeScript'];

//     const opportunities = [];

//     for (let i = 0; i < 30; i++) {
//       const company = createdCompanyProfiles[Math.floor(Math.random() * createdCompanyProfiles.length)];
//       const isInternship = i % 5 === 0;
      
//       const jobSkills = [];
//       const skillCount = Math.floor(Math.random() * 4) + 3;
//       for (let j = 0; j < skillCount; j++) {
//         jobSkills.push(skills[Math.floor(Math.random() * skills.length)]);
//       }

//       const deadline = new Date();
//       deadline.setDate(deadline.getDate() + 30 + Math.floor(Math.random() * 60));

//       opportunities.push({
//         company: company._id,
//         title: jobTitles[Math.floor(Math.random() * jobTitles.length)],
//         type: isInternship ? 'Internship' : ['Full-time', 'Part-time', 'Contract'][Math.floor(Math.random() * 3)],
//         description: `We are looking for a passionate ${jobTitles[Math.floor(Math.random() * jobTitles.length)]} to join our team in ${locations[Math.floor(Math.random() * locations.length)]}. You will work on cutting-edge technologies and solve challenging problems.`,
//         requirements: [
//           `Bachelor's degree in Computer Science or related field`,
//           `${Math.floor(Math.random() * 3) + 1}+ years of experience`,
//           `Strong knowledge of ${jobSkills.slice(0, 2).join(' and ')}`,
//           `Excellent communication and teamwork skills`
//         ],
//         responsibilities: [
//           'Design and implement software solutions',
//           'Collaborate with cross-functional teams',
//           'Write clean, maintainable code',
//           'Participate in code reviews'
//         ],
//         skillsRequired: [...new Set(jobSkills)],
//         location: locations[Math.floor(Math.random() * locations.length)],
//         workMode: ['On-site', 'Remote', 'Hybrid'][Math.floor(Math.random() * 3)],
//         openings: Math.floor(Math.random() * 5) + 1,
//         deadline: deadline,
//         status: 'Active',
//         ...(isInternship ? {
//           stipend: {
//             min: Math.floor(Math.random() * 20000) + 15000,
//             max: Math.floor(Math.random() * 30000) + 30000,
//             currency: 'INR'
//           },
//           duration: Math.floor(Math.random() * 6) + 3
//         } : {
//           salary: {
//             min: Math.floor(Math.random() * 1000000) + 800000,
//             max: Math.floor(Math.random() * 2000000) + 1500000,
//             currency: 'INR',
//             isDisclosed: true
//           }
//         }),
//         eligibility: {
//           minCGPA: 6.0,
//           maxBacklogs: 2,
//           allowedBatches: [2025, 2026, 2027],
//           allowedDepartments: ['CSE', 'IT', 'ECE', 'EEE']
//         },
//         applicationCount: 0,
//         shortlistedCount: 0,
//         createdAt: new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000)
//       });
//     }

//     const createdOpportunities = await Opportunity.insertMany(opportunities);
//     console.log(`✅ Created ${createdOpportunities.length} job opportunities`);

//     // ============================================
//     // 7. CREATE SAMPLE APPLICATIONS - FIXED VERSION
//     // ============================================
//     console.log('\n📝 Creating Sample Applications...');

//     const applications = [];
//     const usedPairs = new Set(); // Track used student+opportunity pairs

//     // Only create applications for first 10 students to avoid duplicates
//     for (let i = 0; i < 10; i++) {
//       const student = createdStudentProfiles[i];
//       // Each student applies to 2-3 unique opportunities
//       const appCount = Math.floor(Math.random() * 2) + 2;
//       const selectedOpps = new Set();
      
//       for (let j = 0; j < appCount; j++) {
//         // Find an opportunity this student hasn't applied to yet
//         let opportunity;
//         let attempts = 0;
//         do {
//           opportunity = createdOpportunities[Math.floor(Math.random() * createdOpportunities.length)];
//           attempts++;
//           if (attempts > 50) break; // Prevent infinite loop
//         } while (
//           selectedOpps.has(opportunity._id.toString()) || 
//           usedPairs.has(`${student._id}-${opportunity._id}`)
//         );

//         if (!opportunity) continue;

//         selectedOpps.add(opportunity._id.toString());
//         usedPairs.add(`${student._id}-${opportunity._id}`);

//         applications.push({
//           student: student._id,
//           opportunity: opportunity._id,
//           status: ['Applied', 'Viewed', 'Shortlisted', 'Rejected'][Math.floor(Math.random() * 4)],
//           appliedAt: new Date(Date.now() - Math.floor(Math.random() * 20) * 24 * 60 * 60 * 1000),
//           resumeUrl: student.resumeUrl,
//           coverLetter: 'I am excited to apply for this position. I believe my skills and experience make me a strong candidate.'
//         });

//         // Update opportunity application count
//         opportunity.applicationCount += 1;
//         if (['Shortlisted', 'Hired'].includes(applications[applications.length - 1].status)) {
//           opportunity.shortlistedCount += 1;
//         }
//         await opportunity.save();
//       }
//     }

//     if (applications.length > 0) {
//       await Application.insertMany(applications);
//       console.log(`✅ Created ${applications.length} sample applications (no duplicates)`);
//     } else {
//       console.log('⚠️ No applications created');
//     }

//     // ============================================
//     // 8. SUMMARY
//     // ============================================
//     console.log('\n' + '='.repeat(50));
//     console.log('📊 SEED DATA COMPLETED SUCCESSFULLY!');
//     console.log('='.repeat(50));
//     console.log(`✅ Admins:        1`);
//     console.log(`✅ Companies:     ${createdCompanyProfiles.length}`);
//     console.log(`✅ Students:      ${createdStudentProfiles.length}`);
//     console.log(`✅ Opportunities: ${createdOpportunities.length}`);
//     console.log(`✅ Applications:  ${applications.length}`);
//     console.log('='.repeat(50));
//     console.log('\n🔐 LOGIN CREDENTIALS:');
//     console.log('='.repeat(50));
//     console.log('👑 Admin:        admin@icims.com / admin123');
//     console.log('🏢 Company:      hr@google.com / Company@123');
//     console.log('👨‍🎓 Student:     student1@college.edu / Student@123');
//     console.log('='.repeat(50));

//   } catch (error) {
//     console.error('❌ Error seeding database:', error);
//   } finally {
//     await mongoose.connection.close();
//     console.log('\n📦 Database connection closed');
//   }
// };

// seedDatabase();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/database');
require('dotenv').config();

// Import Models
const User = require('./models/User');
const StudentProfile = require('./models/StudentProfile');
const CompanyProfile = require('./models/CompanyProfile');
const Opportunity = require('./models/Opportunity');
const Application = require('./models/Application');

const seedDatabase = async () => {
  try {
    await connectDB();
    console.log('📦 Connected to MongoDB');

    // Clear existing data
    console.log('🧹 Clearing existing data...');
    await User.deleteMany({});
    await StudentProfile.deleteMany({});
    await CompanyProfile.deleteMany({});
    await Opportunity.deleteMany({});
    await Application.deleteMany({});
    console.log('✅ Database cleared');

    // ============================================
    // 1. CREATE ADMIN - FIXED VERSION
    // ============================================
    console.log('\n👑 Creating Admin...');
    
    // Generate salt and hash properly
    const adminSalt = await bcrypt.genSalt(10);
    const adminHashedPassword = await bcrypt.hash('admin123', adminSalt);
    
    const admin = await User.create({
      email: 'admin@icims.com',
      password: adminHashedPassword,
      role: 'admin',
      isVerified: true,
      isActive: true,
      profileCompleted: true
    });
    
    // Verify admin password works
    const verifyAdmin = await User.findById(admin._id).select('+password');
    const adminPasswordWorks = await verifyAdmin.matchPassword('admin123');
    console.log(`✅ Admin created - Password working: ${adminPasswordWorks ? 'YES' : 'NO'}`);

    // ============================================
    // 2. CREATE COMPANIES - FIXED
    // ============================================
    console.log('\n🏢 Creating Companies...');
    
    const companySalt = await bcrypt.genSalt(10);
    const companyHashedPassword = await bcrypt.hash('Company@123', companySalt);
    
    const companies = [
      {
        email: 'hr@google.com',
        password: companyHashedPassword,
        role: 'company',
        isVerified: true,
        isActive: true,
        profileCompleted: true
      },
      {
        email: 'careers@microsoft.com',
        password: companyHashedPassword,
        role: 'company',
        isVerified: true,
        isActive: true,
        profileCompleted: true
      },
      {
        email: 'jobs@amazon.com',
        password: companyHashedPassword,
        role: 'company',
        isVerified: true,
        isActive: true,
        profileCompleted: true
      },
      {
        email: 'hr@tcs.com',
        password: companyHashedPassword,
        role: 'company',
        isVerified: true,
        isActive: true,
        profileCompleted: true
      },
      {
        email: 'careers@infosys.com',
        password: companyHashedPassword,
        role: 'company',
        isVerified: true,
        isActive: true,
        profileCompleted: true
      }
    ];

    const createdCompanies = await User.insertMany(companies);
    
    // Verify company passwords
    const verifyCompany = await User.findById(createdCompanies[0]._id).select('+password');
    const companyPasswordWorks = await verifyCompany.matchPassword('Company@123');
    console.log(`✅ Created ${createdCompanies.length} companies - Password working: ${companyPasswordWorks ? 'YES' : 'NO'}`);

    // ============================================
    // 3. CREATE COMPANY PROFILES
    // ============================================
    console.log('\n📋 Creating Company Profiles...');
    
    const companyProfiles = [
      {
        user: createdCompanies[0]._id,
        companyInfo: {
          name: 'Google India',
          description: 'Google is an American multinational technology company specializing in Internet-related services and products.',
          website: 'https://careers.google.com',
          logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg',
          industry: 'IT Services',
          size: 'Enterprise (500+)',
          foundedYear: 1998,
          headquarters: 'Bangalore'
        },
        contactPerson: {
          name: 'Priya Sharma',
          designation: 'HR Director',
          email: 'priya.sharma@google.com',
          phone: '9876543210'
        },
        isVerified: true,
        verifiedAt: new Date()
      },
      {
        user: createdCompanies[1]._id,
        companyInfo: {
          name: 'Microsoft India',
          description: 'Microsoft enables digital transformation for the era of an intelligent cloud and an intelligent edge.',
          website: 'https://careers.microsoft.com',
          logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg',
          industry: 'Software Product',
          size: 'Enterprise (500+)',
          foundedYear: 1975,
          headquarters: 'Hyderabad'
        },
        contactPerson: {
          name: 'Rajesh Kumar',
          designation: 'Talent Acquisition Lead',
          email: 'rajesh.kumar@microsoft.com',
          phone: '9988776655'
        },
        isVerified: true,
        verifiedAt: new Date()
      },
      {
        user: createdCompanies[2]._id,
        companyInfo: {
          name: 'Amazon India',
          description: 'Amazon is guided by four principles: customer obsession rather than competitor focus, passion for invention, commitment to operational excellence, and long-term thinking.',
          website: 'https://amazon.jobs',
          logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg',
          industry: 'IT Services',
          size: 'Enterprise (500+)',
          foundedYear: 1994,
          headquarters: 'Bangalore'
        },
        contactPerson: {
          name: 'Sneha Reddy',
          designation: 'HR Manager',
          email: 'sneha.reddy@amazon.com',
          phone: '9876543211'
        },
        isVerified: true,
        verifiedAt: new Date()
      },
      {
        user: createdCompanies[3]._id,
        companyInfo: {
          name: 'Tata Consultancy Services',
          description: 'TCS is an Indian multinational information technology services and consulting company.',
          website: 'https://www.tcs.com/careers',
          logoUrl: 'https://upload.wikimedia.org/wikipedia/en/b/b1/Tata_Consultancy_Services_Logo.svg',
          industry: 'IT Services',
          size: 'Enterprise (500+)',
          foundedYear: 1968,
          headquarters: 'Mumbai'
        },
        contactPerson: {
          name: 'Venkat Iyer',
          designation: 'Campus Recruitment Head',
          email: 'venkat.iyer@tcs.com',
          phone: '9876543212'
        },
        isVerified: true,
        verifiedAt: new Date()
      },
      {
        user: createdCompanies[4]._id,
        companyInfo: {
          name: 'Infosys Limited',
          description: 'Infosys is a global leader in next-generation digital services and consulting.',
          website: 'https://www.infosys.com/careers',
          logoUrl: 'https://upload.wikimedia.org/wikipedia/en/9/95/Infosys_logo.svg',
          industry: 'IT Services',
          size: 'Enterprise (500+)',
          foundedYear: 1981,
          headquarters: 'Bangalore'
        },
        contactPerson: {
          name: 'Lakshmi Nair',
          designation: 'HR Director',
          email: 'lakshmi.nair@infosys.com',
          phone: '9876543213'
        },
        isVerified: true,
        verifiedAt: new Date()
      }
    ];

    const createdCompanyProfiles = await CompanyProfile.insertMany(companyProfiles);
    console.log(`✅ Created ${createdCompanyProfiles.length} company profiles`);

    // ============================================
    // 4. CREATE STUDENTS (20) - FIXED
    // ============================================
    console.log('\n👨‍🎓 Creating Students...');
    
    const studentSalt = await bcrypt.genSalt(10);
    const studentHashedPassword = await bcrypt.hash('Student@123', studentSalt);
    
    const students = [];
    const studentNames = [
      'Rahul Sharma', 'Priya Patel', 'Amit Kumar', 'Sneha Reddy', 'Vikram Singh',
      'Anjali Gupta', 'Rajesh Nair', 'Divya Venkat', 'Arjun Menon', 'Kavya Iyer',
      'Suresh Babu', 'Meera Krishnan', 'Deepak Choudhary', 'Nisha Jain', 'Sanjay Das',
      'Pooja Malhotra', 'Akash Sharma', 'Riya Kapoor', 'Manish Singh', 'Neha Tiwari'
    ];

    for (let i = 0; i < 20; i++) {
      students.push({
        email: `student${i + 1}@college.edu`,
        password: studentHashedPassword,
        role: 'student',
        isVerified: true,
        isActive: true,
        profileCompleted: true
      });
    }

    const createdStudents = await User.insertMany(students);
    
    // Verify student password
    const verifyStudent = await User.findById(createdStudents[0]._id).select('+password');
    const studentPasswordWorks = await verifyStudent.matchPassword('Student@123');
    console.log(`✅ Created ${createdStudents.length} students - Password working: ${studentPasswordWorks ? 'YES' : 'NO'}`);

    // ============================================
    // 5. CREATE STUDENT PROFILES
    // ============================================
    console.log('\n📋 Creating Student Profiles...');
    
    const departments = ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL'];
    const studentProfiles = [];

    for (let i = 0; i < createdStudents.length; i++) {
      const dept = departments[Math.floor(Math.random() * departments.length)];
      const batch = [2025, 2026, 2027][Math.floor(Math.random() * 3)];
      
      studentProfiles.push({
        user: createdStudents[i]._id,
        personalInfo: {
          name: studentNames[i],
          phone: `9${Math.floor(Math.random() * 1000000000).toString().padStart(9, '0')}`,
          address: `${Math.floor(Math.random() * 100) + 1} College Road, ${['Chennai', 'Bangalore', 'Hyderabad'][Math.floor(Math.random() * 3)]}`,
        },
        academicInfo: {
          rollNo: `${dept}${batch}${(i + 1).toString().padStart(3, '0')}`,
          department: dept,
          batch: batch,
          cgpa: (Math.random() * 2 + 7).toFixed(2),
          backlogs: Math.floor(Math.random() * 3),
        },
        skills: [
          'JavaScript', 'React', 'Node.js', 'Python', 'Java', 'MongoDB', 'SQL'
        ].slice(0, Math.floor(Math.random() * 4) + 3).map(skill => ({ name: skill, level: 'Intermediate' })),
        resumeUrl: `https://example.com/resume/student${i + 1}.pdf`,
        isProfileComplete: true
      });
    }

    const createdStudentProfiles = await StudentProfile.insertMany(studentProfiles);
    console.log(`✅ Created ${createdStudentProfiles.length} student profiles`);

    // ============================================
    // 6. CREATE OPPORTUNITIES (30)
    // ============================================
    console.log('\n💼 Creating Job Opportunities...');

    const jobTitles = [
      'Software Engineer', 'Frontend Developer', 'Backend Developer', 'Full Stack Developer',
      'DevOps Engineer', 'Data Scientist', 'Machine Learning Engineer', 'Cloud Architect',
      'UI/UX Designer', 'Product Manager', 'QA Engineer', 'iOS Developer',
      'Android Developer', 'Systems Engineer', 'Network Engineer', 'Security Analyst'
    ];

    const locations = ['Bangalore', 'Hyderabad', 'Chennai', 'Pune', 'Mumbai', 'Delhi', 'Remote'];
    const skills = ['JavaScript', 'React', 'Node.js', 'Python', 'Java', 'AWS', 'Docker', 'MongoDB', 'SQL', 'TypeScript'];

    const opportunities = [];

    for (let i = 0; i < 30; i++) {
      const company = createdCompanyProfiles[Math.floor(Math.random() * createdCompanyProfiles.length)];
      const isInternship = i % 5 === 0;
      
      const jobSkills = [];
      const skillCount = Math.floor(Math.random() * 4) + 3;
      for (let j = 0; j < skillCount; j++) {
        jobSkills.push(skills[Math.floor(Math.random() * skills.length)]);
      }

      const deadline = new Date();
      deadline.setDate(deadline.getDate() + 30 + Math.floor(Math.random() * 60));

      opportunities.push({
        company: company._id,
        title: jobTitles[Math.floor(Math.random() * jobTitles.length)],
        type: isInternship ? 'Internship' : ['Full-time', 'Part-time', 'Contract'][Math.floor(Math.random() * 3)],
        description: `We are looking for a passionate ${jobTitles[Math.floor(Math.random() * jobTitles.length)]} to join our team in ${locations[Math.floor(Math.random() * locations.length)]}. You will work on cutting-edge technologies and solve challenging problems.`,
        requirements: [
          `Bachelor's degree in Computer Science or related field`,
          `${Math.floor(Math.random() * 3) + 1}+ years of experience`,
          `Strong knowledge of ${jobSkills.slice(0, 2).join(' and ')}`,
          `Excellent communication and teamwork skills`
        ],
        responsibilities: [
          'Design and implement software solutions',
          'Collaborate with cross-functional teams',
          'Write clean, maintainable code',
          'Participate in code reviews'
        ],
        skillsRequired: [...new Set(jobSkills)],
        location: locations[Math.floor(Math.random() * locations.length)],
        workMode: ['On-site', 'Remote', 'Hybrid'][Math.floor(Math.random() * 3)],
        openings: Math.floor(Math.random() * 5) + 1,
        deadline: deadline,
        status: 'Active',
        ...(isInternship ? {
          stipend: {
            min: Math.floor(Math.random() * 20000) + 15000,
            max: Math.floor(Math.random() * 30000) + 30000,
            currency: 'INR'
          },
          duration: Math.floor(Math.random() * 6) + 3
        } : {
          salary: {
            min: Math.floor(Math.random() * 1000000) + 800000,
            max: Math.floor(Math.random() * 2000000) + 1500000,
            currency: 'INR',
            isDisclosed: true
          }
        }),
        eligibility: {
          minCGPA: 6.0,
          maxBacklogs: 2,
          allowedBatches: [2025, 2026, 2027],
          allowedDepartments: ['CSE', 'IT', 'ECE', 'EEE']
        },
        applicationCount: 0,
        shortlistedCount: 0,
        createdAt: new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000)
      });
    }

    const createdOpportunities = await Opportunity.insertMany(opportunities);
    console.log(`✅ Created ${createdOpportunities.length} job opportunities`);

    // ============================================
    // 7. CREATE SAMPLE APPLICATIONS
    // ============================================
    console.log('\n📝 Creating Sample Applications...');

    const applications = [];
    const usedPairs = new Set();

    for (let i = 0; i < 10; i++) {
      const student = createdStudentProfiles[i];
      const appCount = Math.floor(Math.random() * 2) + 2;
      const selectedOpps = new Set();
      
      for (let j = 0; j < appCount; j++) {
        let opportunity;
        let attempts = 0;
        do {
          opportunity = createdOpportunities[Math.floor(Math.random() * createdOpportunities.length)];
          attempts++;
          if (attempts > 50) break;
        } while (
          selectedOpps.has(opportunity._id.toString()) || 
          usedPairs.has(`${student._id}-${opportunity._id}`)
        );

        if (!opportunity) continue;

        selectedOpps.add(opportunity._id.toString());
        usedPairs.add(`${student._id}-${opportunity._id}`);

        applications.push({
          student: student._id,
          opportunity: opportunity._id,
          status: ['Applied', 'Viewed', 'Shortlisted', 'Rejected'][Math.floor(Math.random() * 4)],
          appliedAt: new Date(Date.now() - Math.floor(Math.random() * 20) * 24 * 60 * 60 * 1000),
          resumeUrl: student.resumeUrl,
          coverLetter: 'I am excited to apply for this position. I believe my skills and experience make me a strong candidate.'
        });

        opportunity.applicationCount += 1;
        if (['Shortlisted', 'Hired'].includes(applications[applications.length - 1].status)) {
          opportunity.shortlistedCount += 1;
        }
        await opportunity.save();
      }
    }

    if (applications.length > 0) {
      await Application.insertMany(applications);
      console.log(`✅ Created ${applications.length} sample applications`);
    }

    // ============================================
    // 8. FINAL VERIFICATION
    // ============================================
    console.log('\n' + '='.repeat(50));
    console.log('🔐 FINAL LOGIN VERIFICATION');
    console.log('='.repeat(50));
    
    // Final verification for all roles
    const finalAdmin = await User.findOne({ email: 'admin@icims.com' }).select('+password');
    const finalCompany = await User.findOne({ email: 'hr@google.com' }).select('+password');
    const finalStudent = await User.findOne({ email: 'student1@college.edu' }).select('+password');
    
    if (finalAdmin) {
      const adminWorks = await finalAdmin.matchPassword('admin123');
      console.log(`👑 Admin (admin@icims.com / admin123): ${adminWorks ? '✅ WORKING' : '❌ FAILED'}`);
    }
    
    if (finalCompany) {
      const companyWorks = await finalCompany.matchPassword('Company@123');
      console.log(`🏢 Company (hr@google.com / Company@123): ${companyWorks ? '✅ WORKING' : '❌ FAILED'}`);
    }
    
    if (finalStudent) {
      const studentWorks = await finalStudent.matchPassword('Student@123');
      console.log(`👨‍🎓 Student (student1@college.edu / Student@123): ${studentWorks ? '✅ WORKING' : '❌ FAILED'}`);
    }

    console.log('\n' + '='.repeat(50));
    console.log('📊 SEED DATA COMPLETED SUCCESSFULLY!');
    console.log('='.repeat(50));
    console.log(`✅ Admins:        1`);
    console.log(`✅ Companies:     ${createdCompanyProfiles.length}`);
    console.log(`✅ Students:      ${createdStudentProfiles.length}`);
    console.log(`✅ Opportunities: ${createdOpportunities.length}`);
    console.log(`✅ Applications:  ${applications.length}`);
    console.log('='.repeat(50));
    console.log('\n🔐 LOGIN CREDENTIALS:');
    console.log('='.repeat(50));
    console.log('👑 Admin:        admin@icims.com / admin123');
    console.log('🏢 Company:      hr@google.com / Company@123');
    console.log('👨‍🎓 Student:     student1@college.edu / Student@123');
    console.log('='.repeat(50));

  } catch (error) {
    console.error('❌ Error seeding database:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\n📦 Database connection closed');
  }
};

seedDatabase();