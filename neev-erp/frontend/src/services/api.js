// frontend/src/services/api.js
// Central Axios instance — auto-attaches JWT to every request

import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});

// ── Request interceptor: attach JWT token ─────────────────────────
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('neev_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response interceptor: handle token expiry ─────────────────────
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid — logout
      localStorage.removeItem('neev_token');
      localStorage.removeItem('neev_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ── Auth ──────────────────────────────────────────────────────────
export const authAPI = {
  login:          (data)   => API.post('/auth/login', data),
  getMe:          ()       => API.get('/auth/me'),
  register:       (data)   => API.post('/auth/register', data),
  changePassword: (data)   => API.post('/auth/change-password', data),
};

// ── Sites ─────────────────────────────────────────────────────────
export const sitesAPI = {
  getAll:  ()         => API.get('/sites'),
  getOne:  (id)       => API.get(`/sites/${id}`),
  create:  (data)     => API.post('/sites', data),
  update:  (id, data) => API.put(`/sites/${id}`, data),
  remove:  (id)       => API.delete(`/sites/${id}`),
};

// ── Materials ─────────────────────────────────────────────────────
export const materialsAPI = {
  getAll:  ()         => API.get('/materials'),
  create:  (data)     => API.post('/materials', data),
  update:  (id, data) => API.put(`/materials/${id}`, data),
  remove:  (id)       => API.delete(`/materials/${id}`),
};

// ── Vendors ───────────────────────────────────────────────────────
export const vendorsAPI = {
  getAll:  ()         => API.get('/vendors'),
  create:  (data)     => API.post('/vendors', data),
  update:  (id, data) => API.put(`/vendors/${id}`, data),
  remove:  (id)       => API.delete(`/vendors/${id}`),
};

// ── Procurement ───────────────────────────────────────────────────
export const procurementAPI = {
  getAllPOs:     ()         => API.get('/procurement/po'),
  createPO:     (data)     => API.post('/procurement/po', data),
  updatePO:     (id, data) => API.put(`/procurement/po/${id}`, data),
  markEmail:    (id)       => API.patch(`/procurement/po/${id}/email`),
  deletePO:     (id)       => API.delete(`/procurement/po/${id}`),
  getAllIndents: ()         => API.get('/procurement/indent'),
  createIndent: (data)     => API.post('/procurement/indent', data),
  updateIndent: (id, data) => API.put(`/procurement/indent/${id}`, data),
};

// ── Inventory ─────────────────────────────────────────────────────
export const inventoryAPI = {
  getAll:       ()     => API.get('/inventory'),
  getLowStock:  ()     => API.get('/inventory/low-stock'),
  grn:          (data) => API.post('/inventory/grn', data),
  issue:        (data) => API.post('/inventory/issue', data),
  transfer:     (data) => API.post('/inventory/transfer', data),
};

// ── Users ─────────────────────────────────────────────────────────
export const usersAPI = {
  getAll:            ()         => API.get('/users'),
  update:            (id, data) => API.put(`/users/${id}`, data),
  updatePermissions: (id, data) => API.patch(`/users/${id}/permissions`, data),
  toggleStatus:      (id)       => API.patch(`/users/${id}/toggle-status`),
  remove:            (id)       => API.delete(`/users/${id}`),
};

export default API;
