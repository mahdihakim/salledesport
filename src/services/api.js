import axios from 'axios';

// Smart API URL detection for multiple access methods
const getApiUrl = () => {
  const hostname = window.location.hostname;
  
  // If running on computer (localhost or 127.0.0.1)
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return 'http://localhost:5000/api';
  }
  
  // If running in Android emulator
  if (hostname === '10.0.2.2') {
    return 'http://10.0.2.2:5000/api';
  }
  
  // If running on real phone/device via WiFi (use computer's IP)
  return `http://${hostname}:5000/api`;
};

const API_URL = getApiUrl();

console.log('🌐 API URL:', API_URL); // Debug: see which URL is being used

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getCurrentUser: () => api.get('/auth/me'),
};

// Members API
export const membersAPI = {
  getAll: () => api.get('/members'),
  getById: (id) => api.get(`/members/${id}`),
  create: (data) => api.post('/members', data),
  update: (id, data) => api.put(`/members/${id}`, data),
  delete: (id) => api.delete(`/members/${id}`),
  getStats: () => api.get('/members/stats/overview'),
};

// Sports API
export const sportsAPI = {
  getAll: () => api.get('/sports'),
  getById: (id) => api.get(`/sports/${id}`),
  create: (data) => api.post('/sports', data),
  update: (id, data) => api.put(`/sports/${id}`, data),
  delete: (id) => api.delete(`/sports/${id}`),
};

// Activities API
export const activitiesAPI = {
  getAll: () => api.get('/activities'),
  getByDay: (day) => api.get(`/activities/day/${day}`),
  getById: (id) => api.get(`/activities/${id}`),
  create: (data) => api.post('/activities', data),
  update: (id, data) => api.put(`/activities/${id}`, data),
  delete: (id) => api.delete(`/activities/${id}`),
  book: (id, memberId) => api.post(`/activities/${id}/book`, { memberId }),
  cancelBooking: (id, memberId) => api.delete(`/activities/${id}/book/${memberId}`),
  getMemberBookings: (memberId) => api.get(`/activities/member/${memberId}/bookings`),
};

// Nutrition API
export const nutritionAPI = {
  getAll: () => api.get('/nutrition'),
  getById: (id) => api.get(`/nutrition/${id}`),
  create: (data) => api.post('/nutrition', data),
  update: (id, data) => api.put(`/nutrition/${id}`, data),
  delete: (id) => api.delete(`/nutrition/${id}`),
  addMeal: (planId, data) => api.post(`/nutrition/${planId}/meals`, data),
  assignToMember: (data) => api.post('/nutrition/assign', data),
  getMemberPlan: (memberId) => api.get(`/nutrition/member/${memberId}`),
};

// Subscriptions API
export const subscriptionsAPI = {
  getAll: () => api.get('/subscriptions'),
  getByMember: (memberId) => api.get(`/subscriptions/member/${memberId}`),
  create: (data) => api.post('/subscriptions', data),
  updateStatus: (id, status) => api.put(`/subscriptions/${id}/status`, { status }),
};

// Progress API
export const progressAPI = {
  getByMember: (memberId) => api.get(`/progress/member/${memberId}`),
  addProgress: (data) => api.post('/progress', data),
  checkIn: (data) => api.post('/progress/checkin', data),
  checkOut: (attendanceId) => api.put(`/progress/checkout/${attendanceId}`),
  getAttendance: (memberId) => api.get(`/progress/attendance/member/${memberId}`),
};

// Admin API
export const adminAPI = {
  getDashboardStats: () => api.get('/admin/dashboard/stats'),
  getRecentActivities: () => api.get('/admin/dashboard/recent-activities'),
  getRevenueChart: () => api.get('/admin/dashboard/revenue-chart'),
  getMemberGrowth: () => api.get('/admin/dashboard/member-growth'),
  getPopularActivities: () => api.get('/admin/dashboard/popular-activities'),
};

export default api;
