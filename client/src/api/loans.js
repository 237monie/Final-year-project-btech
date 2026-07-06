import api from './axios';

export const getLoans = (params) => api.get('/loans', { params });
export const getLoan = (id) => api.get(`/loans/${id}`);
export const applyLoan = (data) => api.post('/loans', data);
export const approveLoan = (id, data) => api.post(`/loans/${id}/approve`, data);
export const rejectLoan = (id) => api.post(`/loans/${id}/reject`);
export const addRepayment = (id, data) => api.post(`/loans/${id}/repayment`, data);
export const deleteLoan = (id) => api.delete(`/loans/${id}`);
