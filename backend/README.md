# ICIMS Backend - Integrated College-Industry Management System

A robust Node.js/Express.js backend API for managing college placements, job opportunities, and industry collaborations.

## 🚀 Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT + bcrypt
- **File Storage**: Cloudinary
- **Email**: Nodemailer
- **Logging**: Winston
- **Validation**: express-validator

## 📁 Folder Structure

```
backend/
├── config/         # Database & Cloudinary config
├── controllers/    # Business logic
├── middleware/     # Auth, error handling, upload
├── models/        # MongoDB schemas
├── routes/        # API endpoints
├── utils/         # Email, logger, validation
├── uploads/       # Temporary file storage
├── logs/          # Application logs
├── .env           # Environment variables
├── server.js      # Entry point
└── package.json   # Dependencies
```

## 🔐 Environment Variables

```env
# Server
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/icims

# JWT
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=7d
JWT_COOKIE_EXPIRE=7

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_EMAIL=your_email@gmail.com
SMTP_PASSWORD=your_app_password
FROM_EMAIL=noreply@icims.com
FROM_NAME=ICIMS

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Frontend
FRONTEND_URL=http://localhost:3000
```

## 📦 Installation

```bash
# Clone repository
git clone https://github.com/ANTONY-DEVA-AMALA/icims.git
cd icims/backend

# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env with your credentials

# Start development server
npm run dev

# Start production server
npm start
```

## 🗄️ Database Schema

### Users
| Field | Type | Description |
|-------|------|-------------|
| _id | ObjectId | Primary Key |
| email | String | Unique, indexed |
| password | String | Hashed |
| role | Enum | student/company/admin |
| isVerified | Boolean | Default: false |
| isActive | Boolean | Default: true |
| lastLogin | Date | - |
| createdAt | Date | - |

### Student Profiles
| Field | Type | Description |
|-------|------|-------------|
| _id | ObjectId | Primary Key |
| user | ObjectId | Ref: Users |
| name | String | - |
| phone | String | Unique |
| rollNo | String | Unique |
| department | Enum | CSE/IT/ECE/EEE/MECH/CIVIL |
| batch | Number | - |
| cgpa | Number | 0-10 |
| backlogs | Number | - |
| skills | Array | - |
| resumeUrl | String | - |
| projects | Array | - |

### Company Profiles
| Field | Type | Description |
|-------|------|-------------|
| _id | ObjectId | Primary Key |
| user | ObjectId | Ref: Users |
| companyName | String | Unique |
| industry | Enum | - |
| size | Enum | - |
| website | String | - |
| logoUrl | String | - |
| isVerified | Boolean | Default: false |
| verifiedBy | ObjectId | Ref: Users |
| verifiedAt | Date | - |

### Opportunities
| Field | Type | Description |
|-------|------|-------------|
| _id | ObjectId | Primary Key |
| company | ObjectId | Ref: Company |
| title | String | - |
| type | Enum | Full-time/Internship/Part-time/Contract |
| description | String | - |
| skillsRequired | Array | - |
| location | String | - |
| workMode | Enum | On-site/Remote/Hybrid |
| salary | Object | min, max, currency |
| deadline | Date | - |
| status | Enum | Active/Expired/Closed |
| applicationCount | Number | - |

### Applications
| Field | Type | Description |
|-------|------|-------------|
| _id | ObjectId | Primary Key |
| student | ObjectId | Ref: Student |
| opportunity | ObjectId | Ref: Opportunity |
| status | Enum | Applied/Viewed/Shortlisted/Rejected/Hired |
| appliedAt | Date | - |
| resumeUrl | String | - |
| coverLetter | String | - |
| interviewSchedule | Object | date, time, mode, link, venue |
| feedback | Object | rating, comments |

## 🔌 API Endpoints

### Authentication
```
POST   /api/v1/auth/register     - Register new user
POST   /api/v1/auth/login        - Login user
GET    /api/v1/auth/me           - Get current user
PUT    /api/v1/auth/updatepassword - Update password
POST   /api/v1/auth/forgotpassword - Forgot password
PUT    /api/v1/auth/resetpassword/:token - Reset password
GET    /api/v1/auth/logout       - Logout user
```

### Student
```
GET    /api/v1/students/profile     - Get student profile
PUT    /api/v1/students/profile     - Update student profile
POST   /api/v1/students/resume      - Upload resume
GET    /api/v1/students/applications - Get my applications
GET    /api/v1/students/opportunities - Get eligible opportunities
POST   /api/v1/students/opportunities/:id/apply - Apply for job
GET    /api/v1/students/recommendations - Get job recommendations
```

### Company
```
GET    /api/v1/companies/profile     - Get company profile
PUT    /api/v1/companies/profile     - Update company profile
POST   /api/v1/companies/logo        - Upload company logo
POST   /api/v1/companies/opportunities - Create opportunity
GET    /api/v1/companies/opportunities - Get my opportunities
GET    /api/v1/companies/opportunities/:id/applications - Get applications
PUT    /api/v1/companies/applications/:id/status - Update application status
POST   /api/v1/companies/applications/:id/schedule-interview - Schedule interview
```

### Admin
```
GET    /api/v1/admin/dashboard        - Get platform stats
GET    /api/v1/admin/users            - Get all users
PUT    /api/v1/admin/users/:id/status - Update user status
DELETE /api/v1/admin/users/:id        - Delete user
GET    /api/v1/admin/companies/pending - Get pending verifications
PUT    /api/v1/admin/companies/:id/verify - Verify company
GET    /api/v1/admin/opportunities    - Get all opportunities
GET    /api/v1/admin/reports/placements - Generate placement report
```

### Public
```
GET    /api/v1/opportunities          - Get all active opportunities
GET    /api/v1/opportunities/:id      - Get opportunity details
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run with coverage
npm test -- --coverage
```

## 📊 Database Seeding

```bash
# Seed database with sample data
node seed-data.js

# Sample credentials after seeding:
# Admin:  admin@icims.com / admin123
# Company: hr@google.com / Company@123
# Student: student1@college.edu / Student@123
```

## 🛡️ Security Features

- ✅ JWT-based authentication
- ✅ Password hashing (bcrypt, 10 rounds)
- ✅ Role-based access control (RBAC)
- ✅ MongoDB sanitization
- ✅ XSS protection
- ✅ Rate limiting (100 requests/15min)
- ✅ CORS enabled
- ✅ Secure HTTP headers (Helmet)
- ✅ Input validation
- ✅ File upload validation

## 📈 Logging & Monitoring

- **Winston** for error logging
- **Morgan** for HTTP request logging
- Log rotation enabled
- Error logs: `logs/error.log`
- Combined logs: `logs/combined.log`

## 🚀 Deployment

### Heroku
```bash
heroku create icims-backend
heroku config:set JWT_SECRET=your_secret
heroku config:set MONGODB_URI=your_mongodb_uri
git push heroku main
```

### Docker
```bash
docker build -t icims-backend .
docker run -p 5000:5000 icims-backend
```

## 📝 License

MIT © Antony Deva Amala P

## 👨‍💻 Author

**Antony Deva Amala P**
- GitHub: [@ANTONY-DEVA-AMALA](https://github.com/ANTONY-DEVA-AMALA)
- LinkedIn: [Antony Deva Amala P](https://www.linkedin.com/in/antony-deva-amala-p-3935172ab/)

## 🙏 Acknowledgments

- MongoDB Atlas for database hosting
- Cloudinary for file storage
- Nodemailer for email services
- Express.js community