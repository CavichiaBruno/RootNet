import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const api = axios.create({ baseURL });

export const submitReport = (formData) =>
  api.post('/api/reports', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const getReports = () => api.get('/api/reports');

export const getReport = (id) => api.get(`/api/reports/${id}`);

export const regenerateReport = (id) => api.post(`/api/reports/${id}/regenerate`);

export const logAction = (id, data) => api.post(`/api/reports/${id}/actions`, data);

export const getActions = (id) => api.get(`/api/reports/${id}/actions`);

export const getSpeciesInfo = (q) => api.get('/api/species-search', { params: { q } });

export const askOwen = (reportId, messages) =>
  api.post('/api/chat', { reportId, messages });

export const getRegionContext = (region) =>
  api.get('/api/context', { params: { region } });

export const getAlerts = (id) => api.get(`/api/reports/${id}/alerts`);
