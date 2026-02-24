import axios from 'axios';
import Cookies from 'js-cookie';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = Cookies.get('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      Cookies.remove('token');
      if (typeof window !== 'undefined') window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const login = (data) => api.post('/api/auth/login', data);
export const register = (data) => api.post('/api/auth/register', data);
export const getMe = () => api.get('/api/auth/me');

// Wallet
export const initiateDeposit = (data) => api.post('/api/wallet/deposit', data);
export const checkPaymentStatus = (checkoutId) => api.get(`/api/wallet/status/${checkoutId}`);
export const getTransactions = () => api.get('/api/wallet/transactions');
export const getBalance = () => api.get('/api/wallet/balance');

// Trading
export const getAssets = () => api.get('/api/trading/assets');
export const placeTrade = (data) => api.post('/api/trading/place', data);
export const getTrades = () => api.get('/api/trading/history');
export const getActiveTrades = () => api.get('/api/trading/active');

export default api;
