import axios from 'axios';
import toast from 'react-hot-toast';

// ✅ FIXED: Correct API URL with /v1/
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api/v1';

const api = axios.create({
  baseURL: API_URL,  // Now points to: http://localhost:5000/api/v1/
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Request interceptor - add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log(`🚀 API Request: ${config.method.toUpperCase()} ${config.baseURL}${config.url}`, config.data);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - handle errors
api.interceptors.response.use(
  (response) => {
    console.log(`✅ API Response: ${response.status}`, response.data);
    return response;
  },
  (error) => {
    console.error(`❌ API Error:`, error.response || error);
    
    if (error.response) {
      const { status, data } = error.response;

      // Handle unauthorized
      if (status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
        toast.error('Session expired. Please login again.');
      }

      // Handle forbidden
      if (status === 403) {
        toast.error('You do not have permission to perform this action');
      }

      // Handle not found
      if (status === 404) {
        console.error(`API endpoint not found: ${error.config.url}`);
        toast.error('API endpoint not found. Check server configuration.');
      }

      // Handle validation errors
      if (status === 400 && data.errors) {
        data.errors.forEach(err => {
          toast.error(`${err.field}: ${err.message}`);
        });
      }

      // Handle server errors
      if (status === 500) {
        toast.error('Server error. Please try again later.');
      }

      return Promise.reject(error);
    }

    if (error.request) {
      console.error('Network error - Is backend running?');
      toast.error('Cannot connect to server. Make sure backend is running on port 5000');
    }

    return Promise.reject(error);
  }
);

// ✅ FIXED: Auth services - using CORRECT endpoints
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  logout: () => api.get('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  updatePassword: (data) => api.put('/auth/updatepassword', data),
  forgotPassword: (email) => api.post('/auth/forgotpassword', { email }),
  resetPassword: (token, password) => api.put(`/auth/resetpassword/${token}`, { password }),
};

// Student services
// export const studentAPI = {
//   getProfile: () => api.get('/students/profile'),
//   updateProfile: (data) => api.put('/students/profile', data),
//   uploadResume: (file) => {
//     const formData = new FormData();
//     formData.append('resume', file);
//     return api.post('/students/resume', formData, {
//       headers: { 'Content-Type': 'multipart/form-data' },
//     });
//   },
//   getApplications: () => api.get('/students/applications'),
//   getOpportunities: (params) => api.get('/students/opportunities', { params }),
//   apply: (opportunityId, coverLetter) => 
//     api.post(`/students/opportunities/${opportunityId}/apply`, { coverLetter }),
// };

// Student services - FIXED
export const studentAPI = {
  getProfile: () => api.get('/students/profile'),
  updateProfile: (data) => api.put('/students/profile', data),
  uploadResume: (file) => {
    const formData = new FormData();
    formData.append('resume', file);
    return api.post('/students/resume', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  getApplications: () => api.get('/students/applications'),
  getOpportunities: (params) => api.get('/students/opportunities', { params }),
  getRecommendations: () => api.get('/students/recommendations'), // ✅ NEW ENDPOINT
  apply: (opportunityId, coverLetter) => 
    api.post(`/students/opportunities/${opportunityId}/apply`, { coverLetter }),
};


// Company services
export const companyAPI = {
  getProfile: () => api.get('/companies/profile'),
  updateProfile: (data) => api.put('/companies/profile', data),
  uploadLogo: (file) => {
    const formData = new FormData();
    formData.append('resume', file);
    return api.post('/companies/logo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  getOpportunities: () => api.get('/companies/opportunities'),
  createOpportunity: (data) => api.post('/companies/opportunities', data),
  updateOpportunity: (id, data) => api.put(`/opportunities/${id}`, data),
  deleteOpportunity: (id) => api.delete(`/opportunities/${id}`),
  getApplications: (opportunityId) => 
    api.get(`/companies/opportunities/${opportunityId}/applications`),
  updateApplicationStatus: (applicationId, status, notes) => 
    api.put(`/companies/applications/${applicationId}/status`, { status, notes }),
  scheduleInterview: (applicationId, interviewData) => 
    api.post(`/companies/applications/${applicationId}/schedule-interview`, interviewData),
  getStats: (opportunityId) => api.get(`/opportunities/${opportunityId}/stats`),
};

// Admin services
export const adminAPI = {
  getDashboardStats: () => api.get('/admin/dashboard'),
  getUsers: (params) => api.get('/admin/users', { params }),
  updateUserStatus: (userId, isActive) => 
    api.put(`/admin/users/${userId}/status`, { isActive }),
  deleteUser: (userId) => api.delete(`/admin/users/${userId}`),
  getPendingCompanies: () => api.get('/admin/companies/pending'),
  verifyCompany: (companyId, isVerified, notes) => 
    api.put(`/admin/companies/${companyId}/verify`, { isVerified, verificationNotes: notes }),
  getAllOpportunities: (params) => api.get('/admin/opportunities', { params }),
  generatePlacementReport: (filters) => api.get('/admin/reports/placements', { params: filters }),
};

// Public opportunity services
export const opportunityAPI = {
  getAll: (params) => api.get('/opportunities', { params }),
  getById: (id) => api.get(`/opportunities/${id}`),
};

export default api;