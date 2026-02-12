import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const authService = {
  login: (email, password) => api.post('/api/auth/login', { email, password }),
  register: (data) => api.post('/api/auth/register', data),
  checkSetup: () => api.get('/api/auth/check-setup'),
};

export const userService = {
  create: (data) => api.post('/api/users/create', data),
  list: () => api.get('/api/users'),
};

export const studentService = {
  list: (params) => api.get('/api/students', { params }),
  getById: (id) => api.get(`/api/students/${id}`),
  create: (data) => api.post('/api/students', data),
  update: (id, data) => api.put(`/api/students/${id}`, data),
  delete: (id) => api.delete(`/api/students/${id}`),
};

export const provenanceService = {
  getByStudent: (studentId) => api.get(`/api/provenance/${studentId}`),
};

export const reportService = {
  attendance: () => api.get('/api/reports/attendance'),
  cgpa: () => api.get('/api/reports/cgpa'),
  department: () => api.get('/api/reports/department'),
};

export const notificationService = {
  list: (params) => api.get('/api/notifications', { params }),
};

export default api;
