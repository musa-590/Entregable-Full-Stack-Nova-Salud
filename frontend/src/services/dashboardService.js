import api from '../api/axios';

export const getStats = () => api.get('/dashboard/stats').then((r) => r.data);
export const getAlerts = () => api.get('/dashboard/alerts').then((r) => r.data);
export const getTopProducts = (days = 30) => api.get('/dashboard/top-products', { params: { days } }).then((r) => r.data);
export const getWeeklySales = () => api.get('/dashboard/weekly-sales').then((r) => r.data);
export const markAlertRead = (id) => api.patch(`/dashboard/alerts/${id}/read`).then((r) => r.data);
