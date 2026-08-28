import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Request interceptor — attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('hostelio_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const isAuthRoute =
        window.location.pathname === '/login' ||
        window.location.pathname === '/register' ||
        window.location.pathname === '/forgot-password' ||
        window.location.pathname.startsWith('/reset-password');
      if (!isAuthRoute) {
        localStorage.removeItem('hostelio_token');
        localStorage.removeItem('hostelio_user');
      }
    } else if (error.response?.data?.code === 'PASSWORD_CHANGE_REQUIRED') {
      if (window.location.pathname !== '/change-password') {
        window.location.href = '/change-password';
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// ===== Health Check =====
export const checkHealth = () => api.get('/health');

// ===== Authentication Endpoints =====
export const loginUser = (credentials) => api.post('/auth/login', credentials);
export const registerUser = (userData) => api.post('/auth/register', userData);
export const forgotPassword = (email) => api.post('/auth/forgot-password', { email });
export const resetPassword = (token, newPassword) =>
  api.post(`/auth/reset-password/${token}`, { newPassword });
export const getMe = () => api.get('/auth/me');
export const updateProfile = (profileData) => api.patch('/auth/profile', profileData);
export const changePassword = (data) => api.post('/auth/change-password', data);
export const getStudents = (params) => api.get('/auth/students', { params });

// ===== Admin Student Management & Verification =====
export const getAdminStudents = (params) => api.get('/admin/students', { params });
export const updateStudentStatus = (id, data) => api.patch(`/admin/students/${id}/status`, data);
export const createStudentByAdmin = (data) => api.post('/admin/students', data);
export const updateStudentDetails = (id, data) => api.put(`/admin/students/${id}`, data);
export const deleteStudent = (id) => api.delete(`/admin/students/${id}`);

// ===== Hostel Endpoints =====
export const getHostels = () => api.get('/hostels');
export const getHostelById = (id) => api.get(`/hostels/${id}`);
export const createHostel = (data) => api.post('/hostels', data);
export const updateHostel = (id, data) => api.patch(`/hostels/${id}`, data);
export const deleteHostel = (id) => api.delete(`/hostels/${id}`);

// ===== Room Endpoints =====
export const getRooms = (params) => api.get('/rooms', { params });
export const getRoomById = (id) => api.get(`/rooms/${id}`);
export const getHostelRooms = (hostelId) => api.get(`/rooms/hostel/${hostelId}`);
export const createRoom = (data) => api.post('/rooms', data);
export const updateRoom = (id, data) => api.patch(`/rooms/${id}`, data);
export const deleteRoom = (id) => api.delete(`/rooms/${id}`);
export const getRoomOccupants = (roomId) => api.get(`/rooms/${roomId}/occupants`);
export const bulkGenerateRooms = (data) => api.post('/rooms/bulk-generate', data);
export const bulkUpdateRooms = (data) => api.patch('/rooms/bulk-update', data);
export const bulkDeleteRooms = (data) => api.post('/rooms/bulk-delete', data);

// ===== Booking Endpoints =====
export const createBooking = (data) => api.post('/bookings', data);
export const getMyBookings = () => api.get('/bookings/my');
export const getBookingById = (id) => api.get(`/bookings/${id}`);
export const cancelBooking = (id) => api.patch(`/bookings/${id}/cancel`);
export const getAllBookings = (params) => api.get('/bookings/admin/all', { params });
export const approveBooking = (id) => api.patch(`/bookings/${id}/approve`);
export const rejectBooking = (id, data) => api.patch(`/bookings/${id}/reject`, data);
export const verifyBookingPayment = (id) => api.patch(`/bookings/${id}/payment/verify`);
export const rejectBookingPayment = (id, data) => api.patch(`/bookings/${id}/payment/reject`, data);

// ===== Warden Scoped Endpoints =====
export const getWardenHostel = () => api.get('/warden/hostel');
export const getWardenRooms = (params) => api.get('/warden/rooms', { params });
export const updateWardenRoomStatus = (id, data) => api.patch(`/warden/rooms/${id}/status`, data);
export const getWardenStudents = (params) => api.get('/warden/students', { params });
export const getWardenBookings = (params) => api.get('/warden/bookings', { params });

// ===== Admin Warden Management =====
export const getAdminWardens = () => api.get('/admin/wardens');
export const createAdminWarden = (data) => api.post('/admin/wardens', data);
export const updateAdminWarden = (id, data) => api.patch(`/admin/wardens/${id}`, data);
export const reassignWardenHostel = (id, assignedHostel) =>
  api.patch(`/admin/wardens/${id}/assignment`, { assignedHostel });
export const deactivateAdminWarden = (id) => api.patch(`/admin/wardens/${id}/deactivate`);
export const activateAdminWarden = (id) => api.patch(`/admin/wardens/${id}/activate`);
export const deleteAdminWarden = (id) => api.delete(`/admin/wardens/${id}`);

// ===== Notification Endpoints =====
export const getNotifications = () => api.get('/notifications');
export const markNotificationRead = (id) => api.patch(`/notifications/${id}/read`);
export const markAllNotificationsRead = () => api.patch('/notifications/read-all');

// ===== Analytics Endpoints =====
export const getAdminAnalytics = () => api.get('/analytics/admin');
export const getWardenAnalytics = () => api.get('/analytics/warden');

// ===== System & Booking Session Endpoints =====
export const getBookingSessionStatus = () => api.get('/system/booking-session');
export const startBookingSession = () => api.post('/system/booking-session/start');
export const stopBookingSession = () => api.post('/system/booking-session/stop');
