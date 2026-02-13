import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Layout Components
import Layout from './components/common/Layout';
import PrivateRoute from './components/common/PrivateRoute';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';

// Student Pages
import StudentDashboard from './pages/student/Dashboard';
import StudentProfile from './pages/student/Profile';
import StudentOpportunities from './pages/student/Opportunities';
import StudentApplications from './pages/student/Applications';
import OpportunityDetail from './pages/student/OpportunityDetail';

// Company Pages
import CompanyDashboard from './pages/company/Dashboard';
import CompanyProfile from './pages/company/Profile';
import PostOpportunity from './pages/company/PostOpportunity';
import ManageOpportunities from './pages/company/ManageOpportunities';
import ManageApplications from './pages/company/ManageApplications';
import ApplicationDetail from './pages/company/ApplicationDetail';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminProfile from './pages/admin/Profile';    // ✅ IMPORT THIS (create this file first)
import ManageUsers from './pages/admin/ManageUsers';
import VerifyCompanies from './pages/admin/VerifyCompanies';
import Reports from './pages/admin/Reports';
import AllOpportunities from './pages/admin/AllOpportunities';

// Public Pages
import Home from './pages/Home';
import About from './pages/About';
import Contact from './pages/Contact';
import NotFound from './pages/NotFound';

const theme = createTheme({
  palette: {
    primary: { main: '#2563eb' },
    secondary: { main: '#10b981' },
  },
});

function AppRoutes() {
  const { user, isAuthenticated } = useAuth();

  console.log('📍 AppRoutes - User:', user);
  console.log('📍 AppRoutes - Authenticated:', isAuthenticated);

  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        {/* Public Routes */}
        <Route index element={<Home />} />
        <Route path="home" element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        
        {/* Auth Routes */}
        <Route 
          path="login" 
          element={
            isAuthenticated ? 
              <Navigate to={`/${user?.role}/dashboard`} replace /> : 
              <Login />
          } 
        />
        <Route 
          path="register" 
          element={
            isAuthenticated ? 
              <Navigate to={`/${user?.role}/dashboard`} replace /> : 
              <Register />
          } 
        />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password/:token" element={<ResetPassword />} />
        
        {/* Student Routes */}
        <Route path="student" element={<PrivateRoute role="student" />}>
          <Route path="dashboard" element={<StudentDashboard />} />
          <Route path="profile" element={<StudentProfile />} />
          <Route path="opportunities" element={<StudentOpportunities />} />
          <Route path="opportunities/:id" element={<OpportunityDetail />} />
          <Route path="applications" element={<StudentApplications />} />
        </Route>

        {/* Company Routes */}
        <Route path="company" element={<PrivateRoute role="company" />}>
          <Route path="dashboard" element={<CompanyDashboard />} />
          <Route path="profile" element={<CompanyProfile />} />
          <Route path="post-opportunity" element={<PostOpportunity />} />
          <Route path="manage-opportunities" element={<ManageOpportunities />} />
          <Route path="opportunities/:id/applications" element={<ManageApplications />} />
          <Route path="applications/:id" element={<ApplicationDetail />} />
        </Route>

        {/* Admin Routes */}
        <Route path="admin" element={<PrivateRoute role="admin" />}>
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="profile" element={<AdminProfile />} />     {/* ✅ NOW WORKS */}
          <Route path="users" element={<ManageUsers />} />
          <Route path="verify-companies" element={<VerifyCompanies />} />
          <Route path="opportunities" element={<AllOpportunities />} />
          <Route path="reports" element={<Reports />} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <AuthProvider>
          <Toaster position="top-right" />
          <AppRoutes />
        </AuthProvider>
      </Router>
    </ThemeProvider>
  );
}

export default App;