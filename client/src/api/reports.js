import api from './axios';

export const getReport = (type, params) => api.get(`/reports/${type}`, { params });
export const getReportHistory = () => api.get('/reports/history');
