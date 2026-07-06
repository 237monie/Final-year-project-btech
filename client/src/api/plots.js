import api from './axios';

export const getPlots = () => api.get('/plots');
export const createPlot = (data) => api.post('/plots', data);
export const updatePlot = (id, data) => api.put(`/plots/${id}`, data);
export const deletePlot = (id) => api.delete(`/plots/${id}`);
