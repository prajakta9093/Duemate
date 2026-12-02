/**
 * api.js – Configured Axios client for all DueMate backend requests.
 * Sends httpOnly JWT cookies automatically via withCredentials: true.
 */
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  withCredentials: true,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

let onUnauthorizedHandler = null;

/**
 * Register a callback fired when any non-probe API call returns 401.
 */
export function setUnauthorizedHandler(fn) {
  onUnauthorizedHandler = fn;
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    const isAuthProbe = url.includes('/auth/me') || url.includes('/auth/login') || url.includes('/auth/register');

    if (status === 401 && !isAuthProbe && typeof onUnauthorizedHandler === 'function') {
      onUnauthorizedHandler();
    }

    return Promise.reject(error);
  },
);

/**
 * Extract a user-friendly error message and field-level error map from Axios errors.
 */
export function getApiError(error, fallback = 'Something went wrong. Please try again.') {
  const data = error?.response?.data;
  const fieldErrors = {};

  if (Array.isArray(data?.errors)) {
    for (const item of data.errors) {
      if (item.field && !fieldErrors[item.field]) {
        fieldErrors[item.field] = item.message;
      }
    }
  }

  return {
    message: data?.message || error?.message || fallback,
    fieldErrors,
    status: error?.response?.status,
  };
}

export default api;
