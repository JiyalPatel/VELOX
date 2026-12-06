import { api } from './api.js';

export async function listQRDesigns() {
  const { data } = await api.get('/api/qr');
  return data.qrDesigns;
}

export async function getQRDesign(id) {
  const { data } = await api.get(`/api/qr/${id}`);
  return data.qrDesign;
}

export async function createQRDesign(payload) {
  const { data } = await api.post('/api/qr', payload);
  return data.qrDesign;
}

export async function updateQRDesign(id, payload) {
  const { data } = await api.patch(`/api/qr/${id}`, payload);
  return data.qrDesign;
}

export async function deleteQRDesign(id) {
  const { data } = await api.delete(`/api/qr/${id}`);
  return data;
}
