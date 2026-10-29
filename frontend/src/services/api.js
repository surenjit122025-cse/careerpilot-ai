import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const ML_BASE_URL = import.meta.env.VITE_ML_BASE_URL || 'http://localhost:8000';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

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
