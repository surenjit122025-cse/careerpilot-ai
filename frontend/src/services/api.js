import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const ML_BASE_URL = import.meta.env.VITE_ML_BASE_URL || 'http://localhost:8000';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

const AUTH_SKIP_REFRESH_PATHS = [
  '/auth/login',
  '/auth/register',
  '/auth/refresh',
  '/auth/logout',
  '/auth/otp/send',
  '/auth/otp/verify',
  '/auth/forgot-password',
  '/auth/reset-password',
];

let refreshPromise = null;

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error?.config;
    const status = error?.response?.status;
    const requestUrl = String(originalRequest?.url || '');

    if (
      status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      AUTH_SKIP_REFRESH_PATHS.some((p) => requestUrl.includes(p)) ||
      !localStorage.getItem('careerpilot_token')
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      if (!refreshPromise) {
        refreshPromise = axios
          .post(`${API_BASE_URL}/auth/refresh`, {}, { withCredentials: true, timeout: 10000 })
          .then((res) => {
            const newToken = res.data?.data?.accessToken;
            if (!newToken) {
              throw new Error('Refresh response missing accessToken');
            }
            localStorage.setItem('careerpilot_token', newToken);
            apiClient.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
            if (typeof window !== 'undefined') {
              window.dispatchEvent(new CustomEvent('careerpilot:token-refreshed', { detail: { accessToken: newToken } }));
            }
            return newToken;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      const freshToken = await refreshPromise;
      originalRequest.headers = originalRequest.headers || {};
      originalRequest.headers['Authorization'] = `Bearer ${freshToken}`;
      return apiClient(originalRequest);
    } catch (refreshError) {
      localStorage.removeItem('careerpilot_token');
      delete apiClient.defaults.headers.common['Authorization'];
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('careerpilot:session-expired'));
      }
      return Promise.reject(refreshError);
    }
  }
);

export const mlClient = axios.create({
  baseURL: ML_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const checkBackendHealth = async () => {
  try {
    const response = await apiClient.get('/health');
    return { ok: true, data: response.data };
  } catch (error) {
    return { ok: false, error: error.message };
  }
};

export const checkMLServiceHealth = async () => {
  try {
    const response = await mlClient.get('/health');
    return { ok: true, data: response.data };
  } catch (error) {
    return { ok: false, error: error.message };
  }
};
