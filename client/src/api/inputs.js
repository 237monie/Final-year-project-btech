import api from './axios';

export const getInputs = () => api.get('/inputs');
export const createInput = (data) => api.post('/inputs', data);
export const updateInput = (id, data) => api.put(`/inputs/${id}`, data);
export const deleteInput = (id) => api.delete(`/inputs/${id}`);
