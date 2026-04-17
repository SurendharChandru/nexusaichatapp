import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token on every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Global response error handler
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ── Auth ────────────────────────────────────────────────────────────────────
export const authService = {
  signup: async (name, email, password) => {
    const { data } = await api.post('/auth/signup', { name, email, password });
    return data;
  },
  login: async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    return data;
  },
  getProfile: async () => {
    const { data } = await api.get('/auth/profile');
    return data;
  },
  updateProfile: async (name) => {
    const { data } = await api.patch('/auth/profile', { name });
    return data;
  },
};

// ── Sessions ────────────────────────────────────────────────────────────────
export const sessionService = {
  getAll: async () => {
    const { data } = await api.get('/sessions');
    return data;
  },
  create: async (title) => {
    const { data } = await api.post('/sessions', { title });
    return data;
  },
  delete: async (id) => {
    const { data } = await api.delete(`/sessions/${id}`);
    return data;
  },
  rename: async (id, title) => {
    const { data } = await api.patch(`/sessions/${id}`, { title });
    return data;
  },
};

// ── Messages ────────────────────────────────────────────────────────────────
export const messageService = {
  getBySession: async (sessionId) => {
    const { data } = await api.get(`/messages/${sessionId}`);
    return data;
  },
  send: async (sessionId, content) => {
    const { data } = await api.post('/messages', { sessionId, content });
    return data;
  },
};

export default api;
