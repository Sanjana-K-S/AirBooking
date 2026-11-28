import axios from 'axios';

const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

const api = axios.create({
  baseURL: API,
  headers: {
    'Content-Type': 'application/json',
  },
});

let refreshing = false;
let waiting = [];

function settleQueue(error, token = null) {
  waiting.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token);
  });
  waiting = [];
}

function logout() {
  localStorage.removeItem('access');
  localStorage.removeItem('refresh');
  window.dispatchEvent(new Event('airbooking:logout'));
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access');

  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;

    if (
      error.response?.status !== 401 ||
      !original ||
      original._retry ||
      /\/auth\/(login|register|token\/refresh)\//.test(original.url || '')
    ) {
      return Promise.reject(error);
    }

    const refresh = localStorage.getItem('refresh');

    if (!refresh) {
      logout();
      return Promise.reject(error);
    }

    if (refreshing) {
      return new Promise((resolve, reject) => {
        waiting.push({ resolve, reject });
      }).then((token) => {
        original.headers = original.headers || {};
        original.headers.Authorization = `Bearer ${token}`;
        return api(original);
      });
    }

    original._retry = true;
    refreshing = true;

    try {
      const response = await axios.post(`${API}/auth/token/refresh/`, {
        refresh,
      });

      const newToken = response.data.access;

      if (!newToken) {
        throw new Error('Unable to refresh your session.');
      }

      localStorage.setItem('access', newToken);

      if (response.data.refresh) {
        localStorage.setItem('refresh', response.data.refresh);
      }

      settleQueue(null, newToken);

      original.headers = original.headers || {};
      original.headers.Authorization = `Bearer ${newToken}`;

      return api(original);
    } catch (refreshError) {
      settleQueue(refreshError);
      logout();
      return Promise.reject(refreshError);
    } finally {
      refreshing = false;
    }
  }
);

export default api;