import api from './axios';

export const getProduce = () => api.get('/produce');
export const getProduceById = (id) => api.get(`/produce/detail/${id}`);
export const getCatalog = (params) => api.get('/produce/catalog', { params });
export const createProduce = (data) => api.post('/produce', data);
export const updateProduce = (id, data) => api.put(`/produce/${id}`, data);
export const deleteProduce = (id) => api.delete(`/produce/${id}`);
