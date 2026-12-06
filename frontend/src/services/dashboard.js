import { api } from './api.js';

export async function fetchDashboardOverview() {
  const { data } = await api.get('/api/dashboard/overview');
  return data.overview;
}

export async function fetchRecentLinks() {
  const { data } = await api.get('/api/dashboard/recent-links');
  return data.links;
}

export async function fetchPopularLinks() {
  const { data } = await api.get('/api/dashboard/popular-links');
  return data.links;
}

export async function fetchDashboardActivity(days = 14) {
  const { data } = await api.get('/api/dashboard/activity', { params: { days } });
  return data.activity;
}
