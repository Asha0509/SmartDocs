import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
});

export const documentAPI = {
  upload: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  
  list: () => api.get('/documents'),
  
  delete: (id) => api.delete(`/documents/${id}`),
};

export const chatAPI = {
  sendMessage: (query, sessionId = null) => 
    api.post('/chat', { query, session_id: sessionId }),
  
  createSession: (title = null) => 
    api.post('/sessions', { title }),
  
  getSessions: () => api.get('/sessions'),
  
  getHistory: (sessionId, limit = 50) => 
    api.get(`/sessions/${sessionId}/history?limit=${limit}`),
  
  deleteSession: (sessionId) => api.delete(`/sessions/${sessionId}`),
};

export const systemAPI = {
  getStats: () => api.get('/stats'),
  clearCache: () => api.post('/cache/clear'),
  health: () => api.get('/'),
};

export default api;
