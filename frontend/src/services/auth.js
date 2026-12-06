import { api, API_BASE_URL } from './api.js';

export function getGoogleLoginUrl() {
  return `${API_BASE_URL.replace(/\/+$/, '')}/auth/google`;
}

export async function fetchCurrentUser() {
  const { data } = await api.get('/auth/me');
  return data.user;
}

export async function logoutUser() {
  const { data } = await api.post('/auth/logout');
  return data;
}

export async function deleteAccount() {
  const { data } = await api.delete('/auth/account', {
    data: { confirm: 'DELETE' },
  });
  return data;
}
