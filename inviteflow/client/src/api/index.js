import api from './axios';

// Auth
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
};

// Events
export const eventsAPI = {
  getAll: (params) => api.get('/events', { params }),
  getOne: (id) => api.get(`/events/${id}`),
  getStats: (id) => api.get(`/events/${id}/stats`),
  create: (data) => api.post('/events', data),
  update: (id, data) => api.put(`/events/${id}`, data),
  delete: (id) => api.delete(`/events/${id}`),
};

// Invitees
export const inviteesAPI = {
  getAll: (eventId, params) => api.get(`/events/${eventId}/invitees`, { params }),
  create: (eventId, data) => api.post(`/events/${eventId}/invitees`, data),
  bulkImport: (eventId, file) => {
    const form = new FormData();
    form.append('file', file);
    return api.post(`/events/${eventId}/invitees/bulk-import`, form, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
  update: (id, data) => api.put(`/invitees/${id}`, data),
  delete: (id) => api.delete(`/invitees/${id}`),
  generateCodes: (eventId) => api.post(`/events/${eventId}/invitees/generate-codes`),
  generateCards: (eventId) => api.post(`/events/${eventId}/invitees/generate-cards`),
  export: (eventId, format = 'csv') => api.get(`/events/${eventId}/invitees/export`, { params: { format }, responseType: 'blob' }),
};

// Templates
export const templatesAPI = {
  getAll: () => api.get('/templates'),
  getOne: (id) => api.get(`/templates/${id}`),
  create: (data) => api.post('/templates', data),
  update: (id, data) => api.put(`/templates/${id}`, data),
  delete: (id) => api.delete(`/templates/${id}`),
};

// Sending
export const sendAPI = {
  send: (eventId, data) => api.post(`/events/${eventId}/send`, data),
  resend: (inviteeId) => api.post(`/invitees/${inviteeId}/resend`),
};

// Verify / Scanner
export const verifyAPI = {
  scan: (data) => api.post('/verify/scan', data),
  getCheckIns: (eventId, params) => api.get(`/verify/events/${eventId}/checkins`, { params }),
};

// Organizations
export const orgsAPI = {
  getAll: (params) => api.get('/organizations', { params }),
  getOne: (id) => api.get(`/organizations/${id}`),
  create: (data) => api.post('/organizations', data),
  update: (id, data) => api.put(`/organizations/${id}`, data),
  delete: (id) => api.delete(`/organizations/${id}`),
};

// Users
export const usersAPI = {
  getAll: () => api.get('/users'),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
  getDashboardStats: () => api.get('/users/dashboard-stats'),
};
