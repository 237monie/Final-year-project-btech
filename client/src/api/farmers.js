import api from './axios';

export const getFarmers = (params) => api.get('/farmers', { params });
export const getFarmer = (id) => api.get(`/farmers/${id}`);
export const getMyProfile = () => api.get('/farmers/me');
export const updateMyProfile = (data) => api.put('/farmers/me', data);
export const createFarmer = (data) => api.post('/farmers', data);
export const updateFarmer = (id, data) => api.put(`/farmers/${id}`, data);
export const deleteFarmer = (id) => api.delete(`/farmers/${id}`);
