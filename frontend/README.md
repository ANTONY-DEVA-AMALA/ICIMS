# ICIMS Frontend - Integrated College-Industry Management System

A modern React.js web application for college placement management with role-based dashboards for Students, Companies, and Administrators.

## 🚀 Tech Stack

- **Framework**: React.js 18
- **UI Library**: Material-UI v5
- **State Management**: Context API + React Hooks
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **Forms**: Formik + Yup
- **Charts**: Recharts
- **Date Handling**: date-fns
- **File Upload**: react-dropzone
- **Export**: jspdf, xlsx, file-saver

## 📁 Folder Structure

```
frontend/
├── public/              # Static files
├── src/
│   ├── components/      # Reusable UI components
│   │   ├── common/      # Layout, Navbar, PrivateRoute
│   │   └── ...         
│   ├── pages/          # Route pages
│   │   ├── auth/       # Login, Register, ForgotPassword
│   │   ├── student/    # Student dashboard, profile, opportunities
│   │   ├── company/    # Company dashboard, jobs, applications
│   │   ├── admin/      # Admin dashboard, users, reports
│   │   └── public/     # Home, About, Contact
│   ├── context/        # AuthContext, AlertContext
│   ├── services/       # API integration
│   ├── utils/          # Helpers, constants
│   ├── App.js          # Main component
│   ├── index.js        # Entry point
│   └── index.css       # Global styles
├── .env                # Environment variables
├── package.json        # Dependencies
└── README.md           # Documentation
```

## 🔐 Environment Variables

```env
REACT_APP_API_URL=http://localhost:5000/api/v1
REACT_APP_CLOUDINARY_CLOUD_NAME=your_cloud_name
REACT_APP_CLOUDINARY_UPLOAD_PRESET=icims_uploads
```

## 📦 Installation

```bash
# Clone repository
git clone https://github.com/ANTONY-DEVA-AMALA/icims.git
cd icims/frontend

# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env with your credentials

# Start development server
npm start

# Build for production
npm run build
```

## 🎨 Features

### 👨‍🎓 Student Module
- ✅ **Dashboard**: Overview of applications, profile strength, recommendations
- ✅ **Profile Management**: Personal info, academics, skills, projects, resume upload
- ✅ **Opportunity Browser**: Filter by type, location, salary, work mode
- ✅ **Application Tracking**: Real-time status updates (Applied → Viewed → Shortlisted → Rejected → Hired)
- ✅ **Job Recommendations**: AI-based matching with student profile

### 🏢 Company Module
- ✅ **Company Dashboard**: Analytics, active jobs, recent applications
- ✅ **Profile Management**: Company info, logo, contact details
- ✅ **Job Posting**: Create/edit/delete opportunities with eligibility criteria
- ✅ **Application Review**: View student profiles, shortlist, reject, schedule interviews
- ✅ **Verification System**: Pending → Verified by admin

### 👑 Admin Module
- ✅ **Admin Dashboard**: Platform analytics, user stats, placement trends
- ✅ **User Management**: CRUD operations on all users
- ✅ **Company Verification**: Review and verify company registrations
- ✅ **Opportunity Oversight**: View/edit/delete all job postings
- ✅ **Reports & Analytics**: Department-wise, company-wise, salary-wise analysis
- ✅ **Export Functionality**: PDF, Excel, CSV report generation

## 🗺️ Route Structure

```
/                          - Home page
/login                     - User login
/register                  - User registration
/forgot-password          - Password reset request

/student/dashboard        - Student dashboard
/student/profile          - Student profile
/student/opportunities    - Browse jobs
/student/opportunities/:id - Job details
/student/applications     - My applications

/company/dashboard        - Company dashboard
/company/profile          - Company profile
/company/post-opportunity - Post new job
/company/manage-opportunities - Manage jobs
/company/opportunities/:id/applications - Review applications

/admin/dashboard          - Admin dashboard
/admin/users              - Manage users
/admin/verify-companies   - Verify companies
/admin/opportunities      - All opportunities
/admin/reports            - Placement reports
```

## 🎯 Key Components

### Authentication Context
```javascript
const { user, login, logout, register, isAuthenticated } = useAuth();
// Role checks: isStudent, isCompany, isAdmin
```

### API Services
```javascript
// Student
studentAPI.getProfile()
studentAPI.getOpportunities()
studentAPI.apply(opportunityId)

// Company
companyAPI.createOpportunity(data)
companyAPI.updateApplicationStatus(id, status)

// Admin
adminAPI.getDashboardStats()
adminAPI.verifyCompany(id, isVerified)
adminAPI.generatePlacementReport(filters)
```

## 📊 Data Visualization

- **Line Charts**: Placement trends over time
- **Bar Charts**: Department-wise placement
- **Pie Charts**: Salary distribution
- **Donut Charts**: Application status breakdown

## 📄 Export Features

### PDF Reports
- Professional formatting with headers and footers
- Summary statistics
- Department-wise tables
- Company-wise analysis

### Excel Reports
- Multi-sheet workbook
- Summary, Department, Company, Salary sheets
- Formatted numbers and percentages

### CSV Export
- Structured data sections
- Compatible with Excel/Google Sheets

## 🧪 Test Credentials

```
Admin:    admin@icims.com / admin123
Company:  hr@google.com / Company@123
Student:  student1@college.edu / Student@123
```

## 🚀 Deployment

### Vercel
```bash
npm run build
vercel --prod
```

### Netlify
```bash
npm run build
netlify deploy --prod
```

### Docker
```dockerfile
FROM node:16-alpine
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npx", "serve", "-s", "build"]
```

## ⚡ Performance Optimizations

- ✅ Code splitting with React.lazy()
- ✅ Memoization with React.memo()
- ✅ Debounced search inputs
- ✅ Pagination for large datasets
- ✅ Image optimization
- ✅ Lazy loading for routes

## 🎨 UI/UX Features

- **Responsive Design**: Mobile-first approach
- **Dark Mode Ready**: Theme provider configured
- **Loading Skeletons**: Smooth loading states
- **Toast Notifications**: Real-time feedback
- **Form Validation**: Real-time with Formik + Yup
- **Drag & Drop**: Resume/file uploads

## 📱 Responsive Breakpoints

| Breakpoint | Width | Device |
|------------|-------|--------|
| xs | <600px | Mobile |
| sm | 600px-900px | Tablet |
| md | 900px-1200px | Desktop |
| lg | 1200px-1536px | Large Desktop |
| xl | >1536px | 4K |

## 🔧 Troubleshooting

### Common Issues

**API Connection Refused**
```bash
# Check if backend is running
curl http://localhost:5000/health

# Verify .env REACT_APP_API_URL
echo $REACT_APP_API_URL
```

**Blank Page / 404**
```bash
# Check console for errors (F12)
# Verify routes in App.js
# Clear browser cache
```

**Module Not Found**
```bash
rm -rf node_modules package-lock.json
npm install
```

## 📈 Lighthouse Scores

| Metric | Score |
|--------|-------|
| Performance | 92+ |
| Accessibility | 95+ |
| Best Practices | 94+ |
| SEO | 100 |

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📝 License

MIT © Antony Deva Amala P

## 👨‍💻 Author

**Antony Deva Amala P**
- GitHub: [@ANTONY-DEVA-AMALA](https://github.com/ANTONY-DEVA-AMALA)
- LinkedIn: [Antony Deva Amala P](https://www.linkedin.com/in/antony-deva-amala-p-3935172ab/)

## 🙏 Acknowledgments

- Material-UI Team
- React Community
- MongoDB Atlas
- Cloudinary
- All contributors and testers

## 📬 Contact

For queries and support:
- Email: support@icims.com
- GitHub Issues: [Create Issue](https://github.com/ANTONY-DEVA-AMALA/icims/issues)

---

**Built with ❤️ using MERN Stack by Antony Deva Amala P**