import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor: attach token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('hc_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('hc_token');
      delete api.defaults.headers.common['Authorization'];
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// ── Typed API helpers ─────────────────────────────────────────────────────────

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updatePassword: (data) => api.put('/auth/password', data),
};

export const doctorAPI = {
  getAll: (params) => api.get('/doctors', { params }),
  getById: (id) => api.get(`/doctors/${id}`),
  getSlots: (id, date) => api.get(`/doctors/${id}/slots`, { params: { date } }),
  getDashboard: () => api.get('/doctors/dashboard'),
  updateProfile: (data) => api.put('/doctors/profile', data),
  setAvailability: (data) => api.post('/doctors/availability', data),
};

export const appointmentAPI = {
  getAll: (params) => api.get('/appointments', { params }),
  getById: (id) => api.get(`/appointments/${id}`),
  book: (data) => api.post('/appointments', data),
  updateStatus: (id, data) => api.put(`/appointments/${id}/status`, data),
  cancel: (id, data) => api.put(`/appointments/${id}/cancel`, data),
  rate: (id, data) => api.post(`/appointments/${id}/rate`, data),
};

export const adminAPI = {
  getAnalytics: () => api.get('/admin/analytics'),
  getUsers: (params) => api.get('/admin/users', { params }),
  toggleBlock: (id) => api.put(`/admin/users/${id}/toggle-block`),
  getPendingDoctors: () => api.get('/admin/doctors/pending'),
  verifyDoctor: (id, data) => api.put(`/admin/doctors/${id}/verify`, data),
  getDepartments: () => api.get('/admin/departments'),
  createDepartment: (data) => api.post('/admin/departments', data),
};

export const recordsAPI = {
  getMy: (params) => api.get('/records', { params }),
  upload: (data) => api.post('/records', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id) => api.delete(`/records/${id}`),
};

export const prescriptionAPI = {
  getMy: () => api.get('/prescriptions'),
  create: (data) => api.post('/prescriptions', data),
  getPDF: (id) => api.get(`/prescriptions/${id}/pdf`, { responseType: 'blob' }),
};

export const notificationAPI = {
  getAll: () => api.get('/notifications'),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
};

export const aiAPI = {
  checkSymptoms: (symptoms) => api.post('/ai/symptom-check', { symptoms }),
  healthRisk: (data) => api.post('/ai/health-risk', data),
  chat: (message, history) => api.post('/ai/chat', { message, conversationHistory: history }),
  recommend: (params) => api.get('/ai/recommend-doctors', { params }),
};
