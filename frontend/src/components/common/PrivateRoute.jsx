import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { CircularProgress, Box } from '@mui/material';

const PrivateRoute = ({ role }) => {
  const { user, isAuthenticated, loading } = useAuth();

  console.log('🔐 PrivateRoute Check:', {
    isAuthenticated,
    userRole: user?.role,
    requiredRole: role,
    loading
  });

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
        <CircularProgress />
      </Box>
    );
  }

  if (!isAuthenticated) {
    console.log('❌ Not authenticated, redirecting to login');
    return <Navigate to="/login" replace />;
  }

  if (role && user?.role !== role) {
    console.log(`❌ Role mismatch. Required: ${role}, User role: ${user?.role}`);
    console.log(`✅ Redirecting to /${user?.role}/dashboard`);
    return <Navigate to={`/${user?.role}/dashboard`} replace />;
  }

  console.log('✅ Access granted to protected route');
  return <Outlet />;
};

export default PrivateRoute;