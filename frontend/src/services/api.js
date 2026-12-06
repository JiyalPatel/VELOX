import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Build the full public short URL using the backend redirect prefix (/s/:shortCode).
 */
export function buildShortUrl(shortCode) {
  const base = API_BASE_URL.replace(/\/+$/, '');
  return `${base}/s/${shortCode}`;
}

export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  return error?.response?.data?.message || error?.message || fallback;
}
