import { api } from './api.js';

export async function fetchOverviewAnalytics(days = 30) {
  const { data } = await api.get('/api/analytics/overview', { params: { days } });
  return data;
}

export async function fetchLinkAnalytics(linkId, days = 30) {
  const { data } = await api.get(`/api/analytics/links/${linkId}`, { params: { days } });
  return data;
}

export async function fetchClickTrends(params = {}) {
  const { data } = await api.get('/api/analytics/trends', { params });
  return data.trends;
}
