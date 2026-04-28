import axios from 'axios';

const API = axios.create({ baseURL: 'http://localhost:8080/api' });

export const connectDB = (config) => API.post('/connect', config);
export const getTables = () => API.get('/tables');
export const createTable = (payload) => API.post('/tables', payload);
export const updateTable = (table, payload) => API.put(`/tables/${table}`, payload);
export const deleteTable = (table) => API.delete(`/tables/${table}`);
export const executeQuery = (sql) => API.post('/query', { sql });
export const deleteRow = (table, primaryKey) => API.delete(`/data/${table}`, { data: { primaryKey } });
export const updateRow = (table, primaryKey, data) => API.put(`/data/${table}`, { primaryKey, data });
export const getColumns = (table) => API.get(`/columns/${table}`);
export const addColumn = (table, payload) => API.post(`/columns/${table}`, payload);
export const deleteColumn = (table, column) => API.delete(`/columns/${table}/${column}`);
export const addRow = (table, data) => API.post(`/data/${table}`, data);