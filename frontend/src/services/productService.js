import api from '../api/axios';

export const getProducts = (params) => api.get('/products', { params }).then((r) => r.data);
export const getProduct = (id) => api.get(`/products/${id}`).then((r) => r.data);
export const createProduct = (data) => api.post('/products', data).then((r) => r.data);
export const updateProduct = (id, data) => api.put(`/products/${id}`, data).then((r) => r.data);
export const deleteProduct = (id) => api.delete(`/products/${id}`).then((r) => r.data);
export const getLowStock = () => api.get('/products/alerts/low-stock').then((r) => r.data);
export const updateStock = (id, data) => api.patch(`/products/${id}/stock`, data).then((r) => r.data);
export const searchProducts = (q) => api.get('/products/search', { params: { q } }).then((r) => r.data);
