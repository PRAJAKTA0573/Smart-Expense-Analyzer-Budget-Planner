import axios from 'axios';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach JWT Token from localStorage if exists
api.interceptors.request.use(
  (config) => {
    const user = JSON.parse(localStorage.getItem('expense_user'));
    if (user && user.token) {
      config.headers['Authorization'] = `Bearer ${user.token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Redirect to login if unauthorized
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('expense_user');
      // If we are not on public auth paths, redirect to login
      if (!window.location.pathname.startsWith('/login') && !window.location.pathname.startsWith('/register')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// --- Auth Endpoints ---
export const authService = {
  login: async (username, password) => {
    const res = await api.post('/auth/login', { username, password });
    if (res.data && res.data.token) {
      localStorage.setItem('expense_user', JSON.stringify(res.data));
    }
    return res.data;
  },
  register: async (username, name, email, password, role = 'USER') => {
    const res = await api.post('/auth/register', { username, name, email, password, role });
    return res.data;
  },
  logout: () => {
    localStorage.removeItem('expense_user');
  },
  getCurrentUser: () => {
    return JSON.parse(localStorage.getItem('expense_user'));
  },
};

// --- Transaction Endpoints ---
export const transactionService = {
  getAll: async (startDate, endDate) => {
    const params = {};
    if (startDate && endDate) {
      params.startDate = startDate;
      params.endDate = endDate;
    }
    const res = await api.get('/transactions', { params });
    return res.data;
  },
  create: async (transaction) => {
    const res = await api.post('/transactions', transaction);
    return res.data;
  },
  update: async (id, transaction) => {
    const res = await api.put(`/transactions/${id}`, transaction);
    return res.data;
  },
  delete: async (id) => {
    const res = await api.delete(`/transactions/${id}`);
    return res.data;
  },
  exportCSV: async () => {
    const res = await api.get('/transactions/export', { responseType: 'blob' });
    return res.data; // Returns a Blob for downloads
  },
};

// --- Budget Endpoints ---
export const budgetService = {
  getAll: async (month, year) => {
    const params = {};
    if (month && year) {
      params.month = month;
      params.year = year;
    }
    const res = await api.get('/budgets', { params });
    return res.data;
  },
  createOrUpdate: async (budget) => {
    const res = await api.post('/budgets', budget);
    return res.data;
  },
  delete: async (id) => {
    const res = await api.delete(`/budgets/${id}`);
    return res.data;
  },
  getReport: async (month, year) => {
    const params = {};
    if (month && year) {
      params.month = month;
      params.year = year;
    }
    const res = await api.get('/budgets/report', { params });
    return res.data;
  },
};

// --- Goal Endpoints ---
export const goalService = {
  getAll: async () => {
    const res = await api.get('/goals');
    return res.data;
  },
  create: async (goal) => {
    const res = await api.post('/goals', goal);
    return res.data;
  },
  update: async (id, goal) => {
    const res = await api.put(`/goals/${id}`, goal);
    return res.data;
  },
  delete: async (id) => {
    const res = await api.delete(`/goals/${id}`);
    return res.data;
  },
  deposit: async (id, amount) => {
    const res = await api.patch(`/goals/${id}/deposit`, null, { params: { amount } });
    return res.data;
  },
};

// --- Analytics Endpoints ---
export const analyticsService = {
  getSummary: async (month, year) => {
    const params = {};
    if (month && year) {
      params.month = month;
      params.year = year;
    }
    const res = await api.get('/analytics/summary', { params });
    return res.data;
  },
  getDistribution: async (month, year) => {
    const params = {};
    if (month && year) {
      params.month = month;
      params.year = year;
    }
    const res = await api.get('/analytics/distribution', { params });
    return res.data;
  },
  getTrends: async (limit = 6) => {
    const res = await api.get('/analytics/trends', { params: { limit } });
    return res.data;
  },
  getAlerts: async () => {
    const res = await api.get('/analytics/alerts');
    return res.data;
  },
  getForecast: async () => {
    const res = await api.get('/analytics/forecast');
    return res.data;
  },
};

export default api;
