import axios from 'axios';

const API_BASE_URL = 'http://localhost:3001/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

export const authService = {
  async register(userData: {
    username: string;
    email: string;
    password: string;
    role: string;
  }) {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  async login(credentials: { username: string; password: string }) {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  async verifyMFA(data: { username: string; otp: string }) {
    const response = await api.post('/auth/verify-mfa', data);
    return response.data;
  },

  async verifyToken(token: string) {
    const response = await api.get('/auth/verify', {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  async logout() {
    await api.post('/auth/logout');
  }
};

export const logsService = {
  async getUserLogs(userId: string) {
    const response = await api.get(`/logs/${userId}`);
    return response.data;
  },

  async getDashboardStats() {
    const response = await api.get('/logs/stats');
    return response.data;
  },

  async logAccess(data: {
    userId: string;
    action: string;
    status: string;
    ipAddress: string;
  }) {
    const response = await api.post('/logs', data);
    return response.data;
  }
};

export const adminService = {
  async getAllUsers() {
    const response = await api.get('/admin/users');
    return response.data;
  },

  async updateUserStatus(userId: string, status: string) {
    const response = await api.patch(`/admin/users/${userId}/status`, { status });
    return response.data;
  },

  async getSecurityAlerts() {
    const response = await api.get('/admin/alerts');
    return response.data;
  }
};