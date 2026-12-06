import { api } from './api.js';

export async function listLinks(params = {}) {
  const { data } = await api.get('/api/links', { params });
  return data;
}

export async function checkAlias(shortCode) {
  const { data } = await api.get('/api/links/check-alias', {
    params: { shortCode },
  });
  return data;
}

export async function createLink(payload) {
  const { data } = await api.post('/api/links', payload);
  return data.link;
}

export async function updateLink(id, payload) {
  const { data } = await api.patch(`/api/links/${id}`, payload);
  return data.link;
}

export async function deleteLink(id) {
  const { data } = await api.delete(`/api/links/${id}`);
  return data;
}
