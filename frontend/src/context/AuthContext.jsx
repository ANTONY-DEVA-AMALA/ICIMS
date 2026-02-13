import React, { createContext, useState, useEffect, useContext } from 'react';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('token'));

  useEffect(() => {
    if (token) {
      loadUser();
    } else {
      setLoading(false);
    }
  }, [token]);

  const loadUser = async () => {
    try {
      console.log('🔄 Loading user with token:', token);
      const response = await authAPI.getMe();
      console.log('✅ User profile loaded:', response.data);
      
      // Get the user data from the response
      const userData = response.data.data;
      
      // IMPORTANT: Get role from the stored login response or from user object
      const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
      
      setUser({
        ...userData,
        id: storedUser.id || userData?._id,
        email: storedUser.email || userData?.email,
        role: storedUser.role || userData?.user?.role, // ✅ FIXED: Get role from stored user
        isVerified: storedUser.isVerified || false
      });
      
    } catch (error) {
      console.error('❌ Failed to load user:', error);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const response = await authAPI.login({ email, password });
      console.log('✅ Login response:', response.data);
      
      const { token, user: userData } = response.data;
      
      // Store both token AND user data
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      
      setToken(token);
      setUser(userData);
      
      toast.success('Login successful!');
      return { success: true, user: userData };
    } catch (error) {
      console.error('❌ Login error:', error);
      toast.error(error.response?.data?.error || 'Login failed');
      return { success: false, error: error.response?.data?.error };
    }
  };

  const register = async (userData) => {
    try {
      const response = await authAPI.register(userData);
      console.log('✅ Registration response:', response.data);
      
      const { token, user: registeredUser } = response.data;
      
      // Store both token AND user data
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(registeredUser));
      
      setToken(token);
      setUser(registeredUser);
      
      toast.success('Registration successful!');
      return { success: true, user: registeredUser };
    } catch (error) {
      console.error('❌ Registration error:', error);
      toast.error(error.response?.data?.error || 'Registration failed');
      return { success: false, error: error.response?.data?.error };
    }
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setToken(null);
      setUser(null);
      toast.success('Logged out successfully');
    }
  };

  const value = {
    user,
    setUser,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
    isStudent: user?.role === 'student',
    isCompany: user?.role === 'company',
    isAdmin: user?.role === 'admin',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};